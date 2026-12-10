// =============================================================
// EKBALLO ACADEMY · Teste de Dons — parte 3 "seu jeito e seu
// momento" (issue #294)
//
// Duas medidas curtas que a pessoa responde depois das 160
// perguntas de dons (obrigatórias desde a issue #296):
//
// - TEMPERAMENTO: 32 frases, 8 por temperamento (sanguíneo, colérico,
//   melancólico, fleumático), metade força e metade fraqueza, para
//   nenhum parecer "o bom". Todas no mesmo sentido — item invertido
//   confunde quem não está acostumado com questionário.
// - MOMENTO (termômetro de cansaço): 6 frases no sentido do
//   esgotamento. Quanto mais alto, mais cansada a pessoa está.
//
// A teoria dos quatro temperamentos é ferramenta de autoconhecimento,
// não medida científica nem diagnóstico: o relatório fala em
// "tendência" e nunca usa o temperamento para dizer que um dom "não é
// para você". Lógica pura, testada em testes/dons-perfil.test.ts.
// =============================================================

export const VERSAO_PERFIL = "perfil-v1";

export type Temperamento = "sanguineo" | "colerico" | "melancolico" | "fleumatico";

export const TEMPERAMENTOS: readonly { chave: Temperamento; nome: string }[] = [
  { chave: "sanguineo", nome: "Sanguíneo" },
  { chave: "colerico", nome: "Colérico" },
  { chave: "melancolico", nome: "Melancólico" },
  { chave: "fleumatico", nome: "Fleumático" },
];

/**
 * A ordem já vem misturada (S, C, M, F em rodízio) — é a ordem da tela.
 * Não reordenar: a posição é a resposta gravada.
 */
export const PERGUNTAS_TEMPERAMENTO: readonly { texto: string; t: Temperamento }[] = [
  {
    texto: "Faço amizade com facilidade, até com quem acabei de conhecer.",
    t: "sanguineo",
  },
  {
    texto: "Tomo decisões rápido, mesmo quando os outros ainda estão em dúvida.",
    t: "colerico",
  },
  {
    texto: "Gosto de fazer as coisas bem feitas, nos mínimos detalhes.",
    t: "melancolico",
  },
  {
    texto: "Fico calmo em situações em que os outros ficam nervosos.",
    t: "fleumatico",
  },
  {
    texto: "Numa roda de conversa, sou eu quem mais fala e conta histórias.",
    t: "sanguineo",
  },
  {
    texto: "Quando o grupo está sem rumo, eu tomo a frente e organizo.",
    t: "colerico",
  },
  {
    texto: "Antes de começar algo, penso em tudo o que pode dar errado.",
    t: "melancolico",
  },
  { texto: "Prefiro ouvir a falar.", t: "fleumatico" },
  {
    texto:
      "Fico animado com uma ideia nova, mas tenho dificuldade de terminar o que comecei.",
    t: "sanguineo",
  },
  {
    texto: "Quando aparece um obstáculo, fico com mais vontade de continuar.",
    t: "colerico",
  },
  {
    texto: "Uma música, uma paisagem ou uma leitura bonita mexe muito comigo.",
    t: "melancolico",
  },
  {
    texto: "Quando há uma briga, sou eu quem tenta acalmar e fazer as pazes.",
    t: "fleumatico",
  },
  {
    texto: "Digo “sim” a convites e tarefas antes de pensar se vou dar conta.",
    t: "sanguineo",
  },
  {
    texto: "Prefiro resolver o problema logo a ficar conversando sobre sentimentos.",
    t: "colerico",
  },
  { texto: "Tenho poucos amigos, mas sou muito fiel a eles.", t: "melancolico" },
  {
    texto: "Faço minhas tarefas de sempre com regularidade, sem altos e baixos.",
    t: "fleumatico",
  },
  { texto: "Esqueço compromissos ou chego atrasado sem querer.", t: "sanguineo" },
  { texto: "Fico impaciente com quem é lento ou indeciso.", t: "colerico" },
  {
    texto: "Fico remoendo um erro meu, mesmo depois de muito tempo.",
    t: "melancolico",
  },
  { texto: "Demoro para decidir, mesmo em coisas simples.", t: "fleumatico" },
  { texto: "Quando alguém está triste, eu me emociono junto.", t: "sanguineo" },
  {
    texto: "Tenho dificuldade de pedir desculpas, mesmo sabendo que errei.",
    t: "colerico",
  },
  { texto: "Fico magoado com facilidade com o que dizem de mim.", t: "melancolico" },
  { texto: "Espero alguém tomar a iniciativa antes de eu agir.", t: "fleumatico" },
  { texto: "Fico bravo de repente, mas logo passa e eu esqueço.", t: "sanguineo" },
  { texto: "Quando fico com raiva, falo duro ou com ironia.", t: "colerico" },
  { texto: "Tenho dias de desânimo em que prefiro ficar sozinho.", t: "melancolico" },
  { texto: "Evito pegar tarefas novas porque dão muito trabalho.", t: "fleumatico" },
  {
    texto: "Meu humor muda conforme o lugar e as pessoas à minha volta.",
    t: "sanguineo",
  },
  { texto: "Acho mais fácil fazer sozinho do que depender dos outros.", t: "colerico" },
  {
    texto:
      "Tenho dificuldade de passar uma tarefa para outra pessoa, porque acho que não vai ficar do meu jeito.",
    t: "melancolico",
  },
  {
    texto: "Mudanças me incomodam; prefiro deixar as coisas como estão.",
    t: "fleumatico",
  },
];

/** Índice (0-based) da frase de desânimo — "sempre" nela acende um alerta. */
export const PERGUNTA_DESANIMO = 26;

/** Termômetro de cansaço: todas no sentido do esgotamento. */
export const PERGUNTAS_MOMENTO: readonly string[] = [
  "Sinto-me cansado mesmo depois de descansar.",
  "Sirvo mais por obrigação ou culpa do que por alegria.",
  "Sinto que, se eu parar, as coisas vão desmoronar.",
  "Meu tempo com Deus tem sido só para preparar alguma coisa ou para pedir.",
  "Sinto-me sozinho no que faço, sem ninguém que cuide de mim.",
  "Fico irritado ou desanimado com mais facilidade do que antes.",
];

export const QTD_TEMPERAMENTO = PERGUNTAS_TEMPERAMENTO.length; // 32
export const QTD_MOMENTO = PERGUNTAS_MOMENTO.length; // 6
export const TOTAL_PERFIL = QTD_TEMPERAMENTO + QTD_MOMENTO; // 38
const POR_TEMPERAMENTO = QTD_TEMPERAMENTO / TEMPERAMENTOS.length; // 8
export const MAX_TEMPERAMENTO = POR_TEMPERAMENTO * 4; // 32
export const MAX_MOMENTO = QTD_MOMENTO * 4; // 24

export type Intensidade = "forte" | "presente" | "pouco";

export type FaixaMomento = "florescendo" | "alerta" | "esgotando";

export type ResultadoPerfil = {
  versao: string;
  temperamento: {
    pontos: Record<Temperamento, number>;
    maximo: number;
    /** Um só, ou dois quando empatam no topo ("perfil combinado"). */
    principais: Temperamento[];
    secundario: Temperamento | null;
    /** As quatro barras estão próximas: ninguém se destaca. */
    equilibrado: boolean;
  };
  momento: { pontos: number; maximo: number; faixa: FaixaMomento };
  /** Sinais que pedem a atenção do líder. Vazio = nada a avisar. */
  alertas: ("esgotamento" | "desanimo")[];
};

/**
 * Confere o que veio do navegador: 38 inteiros de 0 a 4, ou nada (a
 * parte não veio). Devolve a lista, null se não veio, ou
 * "invalido" se veio quebrado.
 */
export function validarPerfil(entrada: unknown): number[] | null | "invalido" {
  if (entrada === undefined || entrada === null) return null;
  if (!Array.isArray(entrada) || entrada.length !== TOTAL_PERFIL) return "invalido";
  const limpo: number[] = [];
  for (const v of entrada) {
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 4)
      return "invalido";
    limpo.push(v);
  }
  return limpo;
}

export function nomeTemperamento(t: Temperamento): string {
  return TEMPERAMENTOS.find((x) => x.chave === t)?.nome ?? t;
}

export function intensidade(pontos: number): Intensidade {
  const p = pontos / MAX_TEMPERAMENTO;
  if (p >= 0.66) return "forte";
  if (p >= 0.38) return "presente";
  return "pouco";
}

export function faixaMomento(pontos: number): FaixaMomento {
  if (pontos <= 8) return "florescendo";
  if (pontos <= 15) return "alerta";
  return "esgotando";
}

/**
 * Principal = maior soma. Se a segunda está a 2 pontos ou menos, as
 * duas são principais ("perfil combinado"). Secundário = a segunda,
 * se tiver ao menos 60% da principal e se separar da terceira por 3
 * pontos ou mais. Se as quatro ficam a 4 pontos umas das outras, o
 * perfil é "equilibrado" e nenhuma é destacada.
 */
export function destacarTemperamento(
  pontos: Record<Temperamento, number>,
): Pick<ResultadoPerfil["temperamento"], "principais" | "secundario" | "equilibrado"> {
  const ordem = TEMPERAMENTOS.map((t) => t.chave).sort((a, b) => pontos[b] - pontos[a]);
  const [a, b, c, d] = ordem.map((t) => pontos[t]);
  if (a - d <= 4) return { principais: [], secundario: null, equilibrado: true };
  if (a - b <= 2)
    return { principais: [ordem[0], ordem[1]], secundario: null, equilibrado: false };
  const secundario = b >= a * 0.6 && b - c >= 3 ? ordem[1] : null;
  return { principais: [ordem[0]], secundario, equilibrado: false };
}

export function pontuarPerfil(respostas: readonly number[]): ResultadoPerfil {
  const pontos: Record<Temperamento, number> = {
    sanguineo: 0,
    colerico: 0,
    melancolico: 0,
    fleumatico: 0,
  };
  PERGUNTAS_TEMPERAMENTO.forEach((p, i) => {
    pontos[p.t] += respostas[i] ?? 0;
  });
  const momentoPontos = respostas
    .slice(QTD_TEMPERAMENTO, TOTAL_PERFIL)
    .reduce((s, v) => s + v, 0);
  const faixa = faixaMomento(momentoPontos);
  const alertas: ResultadoPerfil["alertas"] = [];
  if (faixa === "esgotando") alertas.push("esgotamento");
  if (respostas[PERGUNTA_DESANIMO] === 4) alertas.push("desanimo");
  return {
    versao: VERSAO_PERFIL,
    temperamento: {
      pontos,
      maximo: MAX_TEMPERAMENTO,
      ...destacarTemperamento(pontos),
    },
    momento: { pontos: momentoPontos, maximo: MAX_MOMENTO, faixa },
    alertas,
  };
}
