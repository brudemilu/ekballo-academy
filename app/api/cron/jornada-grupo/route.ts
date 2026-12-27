import { createClient } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { type DiaJornada, decidir, linkDoVideo, montarMensagem } from "@/lib/jornada";
import { supabaseFunctionsBase } from "@/lib/supabase/functions-url";

// =============================================================
// JORNADA 180° NO GRUPO (WhatsApp), todo dia às 5h (issue #304)
//
// O pg_cron do box (migration 381) chama de 5 em 5 minutos, das 5h
// às 6h55 de São Paulo. A primeira chamada em que o vídeo do dia já
// abriu no YouTube manda a mensagem; as seguintes não fazem nada.
//
//   GET /api/cron/jornada-grupo              (Bearer CRON_SECRET)
//   GET /api/cron/jornada-grupo?secret=...   (AGENDA_SYNC_SECRET)
//     &dry=1            devolve a mensagem, sem enviar
//     &data=2027-01-01  outro dia (default: hoje em São Paulo)
//     &para=<numero>    teste num número, sem tocar no grupo
//     &vespera=1        confere se o vídeo de AMANHÃ está cadastrado
//
// DESTINO: env `JORNADA_GRUPO_JID`. Sem ela não envia: procurar o
// grupo pelo nome arriscaria mandar no errado.
// =============================================================

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const TZ = "America/Sao_Paulo";
type Banco = ReturnType<typeof admin>;
type Envio = { ok: true } | { ok: false; erro: string; incerto: boolean };

function autorizado(req: NextRequest): boolean {
  const cron = (process.env.CRON_SECRET || "").trim();
  if (cron && req.headers.get("authorization") === `Bearer ${cron}`) return true;
  const agenda = (process.env.AGENDA_SYNC_SECRET || "").trim();
  const q = (req.nextUrl.searchParams.get("secret") || "").trim();
  return agenda !== "" && q === agenda;
}

function admin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

function diaSP(somar = 0): string {
  return new Date(Date.now() + somar * 86_400_000).toLocaleDateString("en-CA", {
    timeZone: TZ,
  });
}

function minutosSP(): number {
  const [h, m] = new Date()
    .toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })
    .split(":")
    .map(Number);
  return h * 60 + m;
}

/** Vídeo agendado ou privado responde erro no oEmbed; no ar, responde 200. */
async function videoNoAr(id: string): Promise<boolean> {
  try {
    const url = encodeURIComponent(linkDoVideo(id));
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${url}`, {
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function chamarEnvio(
  funcao: "enviar-whatsapp-midia" | "enviar-whatsapp-evolution",
  corpo: Record<string, string>,
): Promise<Envio> {
  const base = supabaseFunctionsBase();
  const secret = process.env.INTERNAL_SECRET;
  if (!base || !secret) {
    return { ok: false, erro: "envio não configurado", incerto: false };
  }
  try {
    const res = await fetch(`${base}/${funcao}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-internal-secret": secret },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(25_000),
    });
    if (res.ok) return { ok: true };
    const texto = await res.text().catch(() => "");
    return { ok: false, erro: `${res.status} ${texto}`.trim(), incerto: false };
  } catch (e) {
    // Sem resposta não quer dizer que não saiu: pode ter chegado ao grupo.
    return {
      ok: false,
      erro: e instanceof Error ? e.message : "erro de rede",
      incerto: true,
    };
  }
}

/** A capa do vídeo em alta; o YouTube nem sempre gera essa versão. */
async function urlDaCapa(id: string): Promise<string> {
  const alta = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  try {
    const res = await fetch(alta, {
      method: "HEAD",
      signal: AbortSignal.timeout(5_000),
      cache: "no-store",
    });
    if (res.ok) return alta;
  } catch {
    // Cai na versão menor, que existe para todo vídeo.
  }
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/**
 * A capa vai como IMAGEM, com o texto na legenda. Só o link não basta: o
 * YouTube responde ao servidor com uma página genérica, e a prévia chegava
 * ao WhatsApp sem capa (conferido em 26/12/2026). Se o gateway recusar a
 * imagem, a leitura sai assim mesmo, em texto.
 */
async function enviarLeitura(destinatario: string, d: DiaJornada): Promise<Envio> {
  const mensagem = montarMensagem(d);
  const comCapa = await chamarEnvio("enviar-whatsapp-midia", {
    destinatario,
    tipo: "image",
    url: await urlDaCapa(d.youtube_id!),
    legenda: mensagem,
  });
  if (comCapa.ok || comCapa.incerto) return comCapa;
  console.error("[jornada-grupo] capa recusada, vai em texto", comCapa.erro);
  return chamarEnvio("enviar-whatsapp-evolution", { destinatario, mensagem });
}

/** Reserva (data, destino). False = já tinha sido reservado antes. */
async function reservar(db: Banco, data: string, destino: string): Promise<boolean> {
  const { error } = await db.from("jornada_envios").insert({ data, destino });
  if (!error) return true;
  if (error.code === "23505") return false;
  throw new Error(`jornada_envios: ${error.message}`);
}

/** Um aviso por assunto por dia, pela fila, no destino do aviso de respostas. */
async function avisarBruno(
  db: Banco,
  data: string,
  assunto: string,
  corpo: string,
): Promise<void> {
  let telefone = (process.env.AVISO_RESPOSTAS_DESTINO || "").replace(/\D+/g, "");
  if (!telefone) {
    const { data: dono } = await db
      .from("profiles")
      .select("telefone")
      .eq("is_admin", true)
      .not("telefone", "is", null)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    telefone = (dono?.telefone || "").replace(/\D+/g, "");
  }
  if (telefone.length < 12) return;
  if (!(await reservar(db, data, `aviso:${assunto}`))) return;
  const { error } = await db.from("whatsapp_fila").insert({ telefone, corpo });
  if (error) console.error("[jornada-grupo] aviso não entrou na fila", error.message);
}

export async function GET(req: NextRequest) {
  if (!autorizado(req)) {
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }
  const sp = req.nextUrl.searchParams;
  const vespera = sp.get("vespera") === "1";
  const pedida = sp.get("data") || "";
  const data = /^\d{4}-\d{2}-\d{2}$/.test(pedida) ? pedida : diaSP(vespera ? 1 : 0);
  const para = (sp.get("para") || "").trim();

  const db = admin();
  const { data: linha, error } = await db
    .from("jornada_dias")
    .select("data, dia, referencia, verso, verso_ref, youtube_id")
    .eq("data", data)
    .maybeSingle();
  if (error) {
    return NextResponse.json({ ok: false, erro: error.message }, { status: 500 });
  }
  // Fora do calendário (antes de 01/01 ou depois de 16/06): nada a fazer.
  if (!linha) return NextResponse.json({ ok: true, data, status: "fora da jornada" });
  const d = linha as DiaJornada;

  if (vespera) {
    const falta = !d.youtube_id;
    if (falta) {
      await avisarBruno(
        db,
        data,
        "vespera",
        `⚠️ *Jornada 180°*: o vídeo de amanhã (Dia ${d.dia}, ${d.referencia}) ainda não está agendado.`,
      );
    }
    return NextResponse.json({ ok: true, data, status: falta ? "falta" : "pronto" });
  }

  const pronto = !!d.youtube_id;
  if (sp.get("dry") === "1") {
    return NextResponse.json({
      ok: true,
      dry: true,
      data,
      no_ar: d.youtube_id ? await videoNoAr(d.youtube_id) : null,
      mensagem: pronto ? montarMensagem(d) : null,
    });
  }
  if (para) {
    if (!pronto) {
      return NextResponse.json({ ok: false, erro: "dia sem vídeo" }, { status: 409 });
    }
    return NextResponse.json({
      data,
      teste: true,
      ...(await enviarLeitura(para, d)),
    });
  }

  // O grupo só recebe a leitura de hoje; outra data, só em teste.
  if (data !== diaSP()) {
    return NextResponse.json(
      { ok: false, erro: "outra data só com dry ou para" },
      { status: 400 },
    );
  }
  const grupo = (process.env.JORNADA_GRUPO_JID || "").trim();
  if (!grupo.endsWith("@g.us")) {
    return NextResponse.json(
      { ok: false, erro: "JORNADA_GRUPO_JID não configurado" },
      { status: 500 },
    );
  }

  const { data: feito } = await db
    .from("jornada_envios")
    .select("destino")
    .eq("data", data)
    .eq("destino", grupo)
    .maybeSingle();
  if (feito) return NextResponse.json({ ok: true, data, status: "já enviado" });

  const noAr = d.youtube_id ? await videoNoAr(d.youtube_id) : false;
  const passo = decidir(d, noAr, minutosSP());
  if (passo.acao === "esperar") {
    return NextResponse.json({ ok: true, data, status: "esperando", ...passo });
  }
  if (passo.acao === "avisar") {
    await avisarBruno(
      db,
      data,
      "atraso",
      `⚠️ *Jornada 180°*: a leitura de hoje (Dia ${d.dia}) ainda não foi para o grupo, porque ${passo.motivo}. Continuo tentando até as 6h55.`,
    );
    return NextResponse.json({ ok: false, data, status: "atrasado", ...passo });
  }

  // Reserva ANTES de enviar: dois disparos juntos, só um passa.
  if (!(await reservar(db, data, grupo))) {
    return NextResponse.json({ ok: true, data, status: "já enviado" });
  }
  const envio = await enviarLeitura(grupo, d);
  if (!envio.ok) {
    console.error("[jornada-grupo] envio falhou", envio.erro);
    // Recusa clara: solta a reserva e a próxima chamada tenta de novo. Sem
    // resposta: mantém, porque repetir poderia mandar duas vezes no grupo.
    if (!envio.incerto) {
      await db.from("jornada_envios").delete().eq("data", data).eq("destino", grupo);
    }
    await avisarBruno(
      db,
      data,
      "falha",
      `⚠️ *Jornada 180°*: tive problema para mandar a leitura de hoje (Dia ${d.dia}) no grupo. ${
        envio.incerto
          ? "Não sei se chegou: confira o grupo."
          : "Vou tentar de novo até as 6h55."
      }`,
    );
    return NextResponse.json({ data, status: "erro", ...envio }, { status: 502 });
  }
  await avisarBruno(
    db,
    data,
    "ok",
    `✅ *Jornada 180°*: Dia ${d.dia} no ar e enviado no grupo.${
      d.youtube_id ? `\n${linkDoVideo(d.youtube_id)}` : ""
    }`,
  );
  return NextResponse.json({ ok: true, data, status: "enviado" });
}
