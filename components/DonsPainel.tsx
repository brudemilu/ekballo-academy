"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { mensagemParaPastor } from "@/lib/dons-pastor";
import { formatTelefoneBR, normalizeTelefoneBR } from "@/lib/telefone";

// Peças interativas do painel do Teste de Dons (/admin/dons, issue #289).
// Tudo grava por /api/admin/dons, que confere se é o master.

async function acao(corpo: Record<string, unknown>): Promise<Record<string, unknown>> {
  const r = await fetch("/api/admin/dons", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const dados = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok || !dados.ok)
    throw new Error(String(dados.erro ?? "Não foi possível concluir."));
  return dados;
}

function primeiroNome(nome: string | null | undefined): string {
  const p = (nome ?? "").trim().split(/\s+/)[0] ?? "";
  return p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1).toLocaleLowerCase("pt-BR");
}

function mensagemConvite(nome: string | null, url: string): string {
  const saudacao = nome ? `Olá, ${primeiroNome(nome)}!` : "Olá!";
  return `${saudacao} Preparei para você o Teste de Dons Ministeriais (Efésios 4.11). São 160 frases, leva uns 20 minutos. Responda com calma, pelo que você vive hoje:\n\n${url}`;
}

function useOrigem(): string {
  const [origem, setOrigem] = useState("");
  useEffect(() => setOrigem(window.location.origin), []);
  return origem;
}

/** Endereço do link + copiar + mandar pelo WhatsApp. */
export function DonsCompartilhar({
  token,
  nome,
  telefone,
}: {
  token: string;
  nome: string | null;
  telefone: string | null;
}) {
  const origem = useOrigem();
  const url = `${origem}/dons/${token}`;
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt("Copie o link:", url);
    }
  }

  const wa = `https://wa.me/${telefone ?? ""}?text=${encodeURIComponent(mensagemConvite(nome, url))}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="min-w-0 max-w-full truncate rounded-lg bg-bege-100 px-2 py-1 text-xs text-mesa-700">
        {url}
      </code>
      <button
        type="button"
        onClick={copiar}
        className="rounded-full border border-mesa-300 bg-white px-3 py-1 text-xs font-medium text-mesa-800 hover:border-laranja-400"
      >
        {copiado ? "Copiado ✓" : "Copiar link"}
      </button>
      <a
        href={wa}
        target="_blank"
        rel="noreferrer"
        className="rounded-full bg-[#25D366] px-3 py-1 text-xs font-semibold text-white hover:brightness-95"
      >
        Enviar pelo WhatsApp
      </a>
    </div>
  );
}

/**
 * Cria um link aberto extra (para separar uma turma). Desde a issue #291
 * não há mais link individual: o link público do topo serve a todos.
 */
export function DonsGerarLink() {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [gerado, setGerado] = useState<string | null>(null);

  async function gerar(e: React.FormEvent) {
    e.preventDefault();
    setOcupado(true);
    setErro(null);
    try {
      const r = (await acao({ acao: "gerar-link", tipo: "aberto", titulo })) as {
        convite: { token: string };
      };
      setGerado(r.convite.token);
      setTitulo("");
      router.refresh();
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="rounded-2xl border border-mesa-200 bg-white p-4">
      <form onSubmit={gerar} className="flex flex-wrap items-center gap-2">
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Nome da turma (ex.: EFL março)"
          aria-label="Nome da turma"
          className="min-w-0 flex-1 rounded-xl border border-mesa-300 bg-white px-3 py-2 text-sm text-mesa-900 focus:border-laranja-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={ocupado}
          className="rounded-full border border-mesa-300 bg-white px-4 py-2 text-sm font-semibold text-mesa-800 hover:border-laranja-400 disabled:opacity-60"
        >
          {ocupado ? "Criando…" : "Criar outro link"}
        </button>
      </form>
      {erro && <p className="mt-2 text-sm text-erro-600">{erro}</p>}
      {gerado && (
        <div className="mt-3 rounded-xl border border-acerto-200 bg-acerto-50 p-3">
          <p className="mb-2 text-sm font-medium text-acerto-700">Link pronto:</p>
          <DonsCompartilhar token={gerado} nome={null} telefone={null} />
        </div>
      )}
    </div>
  );
}

/** Encerrar / reabrir um link. */
export function DonsAlternarLink({ id, ativo }: { id: string; ativo: boolean }) {
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  return (
    <button
      type="button"
      disabled={ocupado}
      onClick={async () => {
        if (
          ativo &&
          !window.confirm(
            "Encerrar este link? Quem abrir não conseguirá mais responder.",
          )
        )
          return;
        setOcupado(true);
        try {
          await acao({ acao: "ativar-link", id, ativo: !ativo });
          router.refresh();
        } catch (e) {
          window.alert((e as Error).message);
        } finally {
          setOcupado(false);
        }
      }}
      className="text-xs font-medium text-mesa-600 underline-offset-2 hover:text-laranja-700 hover:underline disabled:opacity-60"
    >
      {ativo ? "Encerrar link" : "Reabrir link"}
    </button>
  );
}

type Anotacao = { id: string; texto: string; criado_em: string };

function dataHora(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Acompanhamento: o que você vai registrando com a pessoa. */
export function DonsAnotacoes({
  pessoaId,
  iniciais,
}: {
  pessoaId: string;
  iniciais: Anotacao[];
}) {
  const [lista, setLista] = useState(iniciais);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    setOcupado(true);
    setErro(null);
    try {
      const r = (await acao({ acao: "anotar", pessoaId, texto })) as {
        anotacao: Anotacao;
      };
      setLista((l) => [r.anotacao, ...l]);
      setTexto("");
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  async function apagar(id: string) {
    if (!window.confirm("Apagar esta anotação?")) return;
    try {
      await acao({ acao: "apagar-anotacao", id });
      setLista((l) => l.filter((a) => a.id !== id));
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  return (
    <div>
      <form onSubmit={salvar} className="mb-4">
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={3}
          placeholder="O que conversaram, o que combinaram, onde ela pode servir…"
          aria-label="Nova anotação de acompanhamento"
          className="w-full rounded-xl border border-mesa-300 bg-white px-3 py-2 text-sm text-mesa-900 focus:border-laranja-400 focus:outline-none"
        />
        {erro && <p className="mt-1 text-sm text-erro-600">{erro}</p>}
        <button
          type="submit"
          disabled={ocupado || !texto.trim()}
          className="mt-2 rounded-full bg-mesa-800 px-4 py-2 text-sm font-semibold text-white hover:bg-mesa-900 disabled:opacity-50"
        >
          {ocupado ? "Salvando…" : "Registrar"}
        </button>
      </form>
      {lista.length === 0 ? (
        <p className="text-sm text-mesa-500">Nenhuma anotação ainda.</p>
      ) : (
        <ul className="space-y-3">
          {lista.map((a) => (
            <li key={a.id} className="rounded-xl border border-mesa-200 bg-white p-3">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs text-mesa-500">
                <time dateTime={a.criado_em}>{dataHora(a.criado_em)}</time>
                <button
                  type="button"
                  onClick={() => apagar(a.id)}
                  className="hover:text-erro-600"
                  aria-label="Apagar anotação"
                >
                  Apagar
                </button>
              </div>
              <p className="whitespace-pre-line text-justify hyphens-auto text-sm leading-relaxed text-mesa-800">
                {a.texto}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Corrigir nome/WhatsApp ou apagar a pessoa com todo o histórico. */
export function DonsPessoaAcoes({
  id,
  nome,
  telefone,
}: {
  id: string;
  nome: string;
  telefone: string | null;
}) {
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [n, setN] = useState(nome);
  const [t, setT] = useState(telefone ? formatTelefoneBR(telefone) : "");
  const [erro, setErro] = useState<string | null>(null);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    try {
      await acao({ acao: "editar-pessoa", id, nome: n, telefone: t });
      setEditando(false);
      router.refresh();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  async function apagar() {
    if (
      !window.confirm(
        `Apagar ${nome} e TODO o histórico (testes, anotações e links)? Não dá para desfazer.`,
      )
    )
      return;
    try {
      await acao({ acao: "apagar-pessoa", id });
      router.push("/admin/dons");
      router.refresh();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  if (!editando) {
    return (
      <div className="flex gap-3 text-sm">
        <button
          type="button"
          onClick={() => setEditando(true)}
          className="font-medium text-mesa-700 hover:text-laranja-700"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={apagar}
          className="font-medium text-mesa-500 hover:text-erro-600"
        >
          Apagar pessoa
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={salvar} className="flex flex-wrap items-center gap-2">
      <input
        value={n}
        onChange={(e) => setN(e.target.value)}
        aria-label="Nome"
        className="rounded-xl border border-mesa-300 px-3 py-1.5 text-sm"
      />
      <input
        value={t}
        onChange={(e) => setT(formatTelefoneBR(e.target.value))}
        aria-label="WhatsApp"
        placeholder="WhatsApp"
        inputMode="tel"
        className="w-40 rounded-xl border border-mesa-300 px-3 py-1.5 text-sm"
      />
      <button
        type="submit"
        className="rounded-full bg-mesa-800 px-3 py-1.5 text-sm font-semibold text-white"
      >
        Salvar
      </button>
      <button
        type="button"
        onClick={() => setEditando(false)}
        className="text-sm text-mesa-600"
      >
        Cancelar
      </button>
      {erro && <p className="w-full text-sm text-erro-600">{erro}</p>}
    </form>
  );
}

export function DonsApagarTeste({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        if (!window.confirm("Apagar este teste do histórico? Não dá para desfazer."))
          return;
        try {
          await acao({ acao: "apagar-teste", id });
          router.refresh();
        } catch (e) {
          window.alert((e as Error).message);
        }
      }}
      className="text-xs font-medium text-mesa-500 hover:text-erro-600"
    >
      Apagar este teste
    </button>
  );
}

/** Manda à pessoa o endereço do relatório dela (issue #294). */
export function DonsEnviarRelatorio({
  chave,
  nome,
  telefone,
  assinatura = null,
}: {
  chave: string;
  nome: string;
  telefone: string | null;
  /** Assinatura do link do pastor: com ela, aparece o PDF do pastor. */
  assinatura?: string | null;
}) {
  const origem = useOrigem();
  const url = `${origem}/dons/resultado/${chave}`;
  const primeiro = nome.trim().split(/\s+/)[0] ?? "";
  const texto = `Olá, ${primeiro}! Aqui está o seu relatório do Teste de Dons Ministeriais, com o que apareceu para você, onde servir e um plano para os próximos 90 dias: ${url}`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`https://wa.me/${telefone ?? ""}?text=${encodeURIComponent(texto)}`}
        target="_blank"
        rel="noreferrer"
        className="rounded-full bg-[#25D366] px-3 py-1 text-xs font-semibold text-white hover:brightness-95"
      >
        Mandar o relatório pelo WhatsApp
      </a>
      <a
        href={`/dons/resultado/${chave}`}
        target="_blank"
        rel="noreferrer"
        className="rounded-full border border-mesa-300 bg-white px-3 py-1 text-xs font-medium text-mesa-800 hover:border-laranja-400"
      >
        Abrir como a pessoa vê
      </a>
      <a
        href={`/dons/resultado/${chave}?pdf=1`}
        target="_blank"
        rel="noreferrer"
        className="rounded-full border border-mesa-300 bg-white px-3 py-1 text-xs font-medium text-mesa-800 hover:border-laranja-400"
      >
        Baixar PDF da pessoa
      </a>
      {assinatura && (
        <a
          href={`/dons/resultado/${chave}?p=${assinatura}&pdf=1`}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-mesa-300 bg-white px-3 py-1 text-xs font-medium text-mesa-800 hover:border-laranja-400"
        >
          Baixar PDF do pastor
        </a>
      )}
    </div>
  );
}

type PastorGuardado = { nome: string; telefone: string };
const CHAVE_PASTORES = "dons-pastores";

function lerPastores(): PastorGuardado[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_PASTORES) || "[]");
    return Array.isArray(v) ? v.slice(0, 8) : [];
  } catch {
    return [];
  }
}

/**
 * Manda o relatório ao pastor da pessoa (issue #298). Abre o WhatsApp
 * do master com a mensagem pronta e o link da versão do pastor (com o
 * quadro de acompanhamento). Os pastores usados ficam guardados só neste
 * navegador, para o próximo envio ser um toque.
 */
export function DonsEnviarPastor({
  chave,
  assinatura,
  nome,
}: {
  chave: string;
  assinatura: string;
  nome: string;
}) {
  const origem = useOrigem();
  const [aberto, setAberto] = useState(false);
  const [pastor, setPastor] = useState("");
  const [telefone, setTelefone] = useState("");
  const [guardados, setGuardados] = useState<PastorGuardado[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (aberto) setGuardados(lerPastores());
  }, [aberto]);

  function enviar() {
    const numero = normalizeTelefoneBR(telefone);
    if (!numero) {
      setErro("Confira o WhatsApp do pastor, com DDD.");
      return;
    }
    setErro("");
    const url = `${origem}/dons/resultado/${chave}?p=${assinatura}`;
    const texto = mensagemParaPastor({ pastor, pessoa: nome, url });
    const lista = [
      { nome: pastor.trim(), telefone: numero },
      ...lerPastores().filter((x) => x.telefone !== numero),
    ].slice(0, 8);
    try {
      localStorage.setItem(CHAVE_PASTORES, JSON.stringify(lista));
    } catch {
      // Sem armazenamento (aba anônima): só não lembra o pastor.
    }
    setGuardados(lista);
    window.open(
      `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`,
      "_blank",
      "noreferrer",
    );
  }

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="rounded-full border border-[#25D366] bg-white px-3 py-1 text-xs font-semibold text-[#128C4B] hover:bg-[#25D366]/10"
      >
        Enviar para o pastor
      </button>
    );
  }

  return (
    <div className="w-full rounded-xl border border-mesa-200 bg-white p-4">
      <p className="mb-3 text-sm font-semibold text-mesa-900">
        Enviar o relatório de {nome} para o pastor
      </p>
      {guardados.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {guardados.map((g) => (
            <button
              key={g.telefone}
              type="button"
              onClick={() => {
                setPastor(g.nome);
                setTelefone(formatTelefoneBR(g.telefone));
              }}
              className="rounded-full border border-mesa-300 bg-bege-50 px-3 py-1 text-xs text-mesa-800 hover:border-laranja-400"
            >
              {g.nome || formatTelefoneBR(g.telefone)}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-mesa-700">
          Nome do pastor
          <input
            value={pastor}
            onChange={(e) => setPastor(e.target.value)}
            placeholder="Ex.: Pr. Esdras"
            className="mt-1 w-full rounded-lg border border-mesa-300 px-3 py-2 text-sm text-mesa-900"
          />
        </label>
        <label className="text-xs text-mesa-700">
          WhatsApp do pastor
          <input
            value={telefone}
            onChange={(e) => setTelefone(formatTelefoneBR(e.target.value))}
            inputMode="tel"
            placeholder="(31) 99999-8888"
            className="mt-1 w-full rounded-lg border border-mesa-300 px-3 py-2 text-sm text-mesa-900"
          />
        </label>
      </div>
      {erro && <p className="mt-2 text-xs text-red-700">{erro}</p>}
      <p className="mt-3 text-xs text-mesa-600">
        O pastor recebe o relatório completo com o quadro de acompanhamento, que a
        pessoa não vê.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={enviar}
          className="rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-semibold text-white hover:brightness-95"
        >
          Abrir no WhatsApp
        </button>
        <a
          href={`/dons/resultado/${chave}?p=${assinatura}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-mesa-300 bg-white px-3 py-1.5 text-xs font-medium text-mesa-800 hover:border-laranja-400"
        >
          Ver como o pastor vê
        </a>
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="px-2 py-1.5 text-xs text-mesa-600 hover:text-mesa-900"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
