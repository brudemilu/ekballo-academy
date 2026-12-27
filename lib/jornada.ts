// =============================================================
// JORNADA 180° · a mensagem das 5h no grupo do WhatsApp (issue #304)
//
// Só lógica pura: o texto que vai para o grupo e a decisão do que
// fazer a cada disparo do cron. Quem fala com banco, YouTube e
// WhatsApp é app/api/cron/jornada-grupo/route.ts.
//
// O Bruno aprovou o MODELO da mensagem; todo dia sai no mesmo
// padrão, sem passar por ele. Mudou o texto aqui, mudou para todos
// os dias — mostre a ele antes.
// =============================================================

const TZ = "America/Sao_Paulo";

export const PLAYLIST_JORNADA = "https://www.youtube.com/playlist?list=PLTIGzli2aYEY";

/** Minutos depois das 5h em que o atraso vira aviso para o Bruno. */
export const TOLERANCIA_MIN = 20;
const INICIO_MIN = 5 * 60;

export type DiaJornada = {
  data: string; // YYYY-MM-DD
  dia: number; // 1 a 180, contando os domingos de pausa
  leitura: number | null; // 1 a 167; null = domingo de pausa
  referencia: string | null;
  verso: string | null;
  verso_ref: string | null;
  youtube_id: string | null;
};

export type Passo =
  | { acao: "enviar" }
  | { acao: "esperar"; motivo: string }
  | { acao: "avisar"; motivo: string };

/** "Sexta-feira, 1º de janeiro" */
export function dataPorExtenso(data: string): string {
  const d = new Date(`${data}T12:00:00-03:00`);
  const semana = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TZ,
    weekday: "long",
  }).format(d);
  const mes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TZ,
    month: "long",
  }).format(d);
  const n = Number(data.slice(8, 10));
  const inicial = semana.charAt(0).toUpperCase() + semana.slice(1);
  return `${inicial}, ${n === 1 ? "1º" : n} de ${mes}`;
}

export function linkDoVideo(youtubeId: string): string {
  return `https://youtu.be/${youtubeId}`;
}

export function montarMensagem(d: DiaJornada): string {
  if (d.leitura === null) {
    return [
      `*Jornada 180° · Dia ${d.dia}*\n${dataPorExtenso(d.data)}`,
      "☕ *Domingo de pausa*",
      "Hoje não tem leitura nova. Aproveite para colocar em dia o que ficou para trás.",
      `🎧 Todas as leituras estão aqui:\n${PLAYLIST_JORNADA}`,
    ].join("\n\n");
  }
  if (!d.youtube_id) throw new Error("leitura sem vídeo não vira mensagem");
  // O itálico do WhatsApp quebra se houver "_" dentro; o texto bíblico não tem.
  return [
    `*Jornada 180° · Dia ${d.dia}*\n${dataPorExtenso(d.data)}`,
    `📖 *Leitura de hoje:* ${d.referencia}`,
    `_“${aspasInternas(d.verso ?? "")}”_\n${d.verso_ref}`,
    `🎧 Ouça aqui:\n${linkDoVideo(d.youtube_id)}`,
    "Mande para alguém que também quer ler a Bíblia este ano.",
  ].join("\n\n");
}

/** Dentro da citação, as aspas duplas do texto viram simples. */
function aspasInternas(t: string): string {
  return t.replace(/[‘’]/g, "").replace(/“/g, "‘").replace(/”/g, "’");
}

/**
 * O cron bate de 5 em 5 minutos, das 5h às 6h55. O YouTube às vezes
 * libera o vídeo agendado com um ou dois minutos de atraso: link
 * mandado antes disso chega ao grupo sem capa e abre em erro. Por isso
 * a mensagem espera o vídeo estar no ar e, passada a tolerância, o
 * Bruno é avisado — o grupo nunca recebe link quebrado.
 */
export function decidir(
  d: DiaJornada,
  videoNoAr: boolean,
  minutosDoDia: number,
): Passo {
  if (minutosDoDia < INICIO_MIN) {
    return { acao: "esperar", motivo: "ainda não são 5h" };
  }
  if (d.leitura === null || (d.youtube_id && videoNoAr)) return { acao: "enviar" };
  const motivo = d.youtube_id
    ? "o vídeo ainda não abriu no YouTube"
    : "o vídeo do dia não foi cadastrado";
  return minutosDoDia >= INICIO_MIN + TOLERANCIA_MIN
    ? { acao: "avisar", motivo }
    : { acao: "esperar", motivo };
}
