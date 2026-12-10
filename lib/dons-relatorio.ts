// =============================================================
// EKBALLO ACADEMY · Teste de Dons — textos do relatório (issue #294)
//
// O que a pessoa lê depois do teste: o que é a inclinação dela, como
// ela fica saudável ou adoece, de quem ela precisa, onde servir, um
// plano de 90 dias, o temperamento e o cruzamento dos dois.
//
// Regras de redação (decisão do Bruno, 10/12/2026):
// - o link é aberto a pessoas de QUALQUER igreja ou denominação: nada
//   de doutrina de uma igreja só, nada de "sua célula" como se todo
//   mundo tivesse;
// - os livros da plataforma serviram de base, mas NÃO são citados:
//   nenhum nome de livro, autor ou frase entre aspas;
// - "inclinação", nunca cargo, título ou autoridade. Quem reconhece
//   função na igreja é a liderança, não um questionário;
// - temperamento é "tendência", não rótulo, e nunca decide dom.
// =============================================================

import { DONS, type Dom } from "@/lib/dons";
import type { FaixaMomento, Temperamento } from "@/lib/dons-perfil";

export const ABERTURA =
  "Este resultado mostra para onde você tende hoje. Ele não é um cargo nem um título, e não diz que função você deve ocupar: funções na igreja são reconhecidas pela liderança, não por um teste. É um retrato de como Deus fez você para servir no corpo de Cristo. Os cinco dons de Efésios 4.11 funcionam como um jardim: cada planta floresce de um jeito, se cansa de um jeito, e todas precisam umas das outras. Ninguém foi feito para carregar os cinco sozinho.";

export const CONFIRMACAO =
  "Um dom se confirma servindo: quando você serve nessa área, há alegria, há fruto, e pessoas maduras à sua volta reconhecem isso. Use este resultado como ponto de partida para experimentar, e não como palavra final.";

export type TextoDom = {
  /** "Apostólica", "Pastoral"… — para "sua inclinação mais forte é…". */
  inclinacao: string;
  /** Uma frase: o que este dom faz pelo corpo. */
  essencia: string;
  quemVoce: string;
  saudavel: string;
  cuidado: string;
  precisa: string;
  ondeServir: string[];
  passos: { quando: string; texto: string }[];
  perguntas: string[];
};

export const TEXTO_DOM: Record<Dom, TextoDom> = {
  apostolo: {
    inclinacao: "Apostólica",
    essencia: "abre caminhos novos e lança alicerces para que outros construam.",
    quemVoce:
      "Você enxerga o que ainda não existe e sente vontade de começar: um grupo novo, um trabalho novo, uma frente onde ninguém chegou. Gosta de organizar, de juntar pessoas em torno de um propósito e de ver a obra se espalhar para além do lugar onde você está.",
    saudavel:
      "Forma pessoas enquanto constrói projetos. Delega com alegria, termina o que começa e fica feliz quando outros constroem em cima do que você começou. Planeja depois de orar, e não no lugar de orar.",
    cuidado:
      "Querer controlar tudo, viver inquieto, começar muitas coisas e deixar obras pela metade. Tratar pessoas como peças do projeto. Carregar o peso da visão inteira sozinho até esgotar.",
    precisa:
      "De alguém mais experiente que aconselhe você, de companheiros que entendam o peso do que você carrega e de pessoas em quem investir. Precisa de quem cuide das pessoas (pastores) e de quem firme o que foi começado (mestres).",
    ondeServir: [
      "Abrir um grupo, núcleo ou trabalho novo",
      "Missões e plantação de igrejas",
      "Organizar e articular equipes e ministérios",
      "Projetos de alcance na cidade",
      "Ajudar a resolver conflitos entre equipes, sob a liderança da igreja",
    ],
    passos: [
      {
        quando: "Esta semana",
        texto:
          "Escolha uma tarefa que só você faz e passe para outra pessoa, ensinando como fazer.",
      },
      {
        quando: "Todo dia",
        texto:
          "Antes de planejar, ore: “Senhor, o que o Senhor já está fazendo, de que eu posso participar?”",
      },
      {
        quando: "Mês 1",
        texto: "Termine uma coisa que você começou antes de começar outra.",
      },
      {
        quando: "Mês 2",
        texto:
          "Escolha uma ou duas pessoas para formar de perto, e conte a elas a visão.",
      },
      {
        quando: "Mês 3",
        texto:
          "Converse com seu pastor ou líder sobre este resultado e sobre onde abrir caminho, com o apoio da igreja.",
      },
    ],
    perguntas: [
      "As pessoas que eu lidero se sentem capacitadas ou usadas?",
      "O que eu comecei e ainda não terminei?",
      "Quem eu estou preparando para continuar o que eu comecei?",
    ],
  },
  profeta: {
    inclinacao: "Profética",
    essencia: "percebe o que está fora do lugar e chama o povo de volta para Deus.",
    quemVoce:
      "Você percebe quando algo não está certo, na vida de uma pessoa ou de um grupo, e não consegue ficar calado diante disso. Tem sensibilidade para a voz de Deus, gosta de oração e intercessão, e deseja que a igreja viva de verdade o que prega.",
    saudavel:
      "Fala a verdade com ternura, e ora pela pessoa antes de corrigi-la. Suas palavras edificam, exortam e consolam. Sabe esperar a hora certa de falar e aceita que o que sente seja conferido pela Bíblia e por irmãos maduros.",
    cuidado:
      "Dureza, espírito crítico, isolamento. Achar que ser rejeitado prova que você está certo. Deixar uma ferida antiga falar como se fosse zelo. Desanimar depois de uma grande batalha e pensar “só eu sobrei”.",
    precisa:
      "De comunidade: você não está sozinho. Precisa de pessoas maduras com quem testar o que sente antes de falar em público, e de pastores ao seu lado, que acolham as pessoas que sua palavra confronta.",
    ondeServir: [
      "Intercessão e equipes de oração",
      "Encorajamento e exortação pessoal, com mansidão",
      "Ações de justiça e de cuidado com os vulneráveis",
      "Apoio à liderança para enxergar pontos cegos, em particular",
      "Momentos de adoração e de busca a Deus",
    ],
    passos: [
      {
        quando: "Esta semana",
        texto: "Separe um tempo de oração só para ouvir, sem lista de pedidos.",
      },
      { quando: "Todo dia", texto: "Antes de corrigir alguém, ore por essa pessoa." },
      {
        quando: "Mês 1",
        texto:
          "Escolha um irmão maduro e combine de levar a ele o que você sente antes de falar em público.",
      },
      {
        quando: "Mês 2",
        texto: "Para cada correção que fizer, faça também um encorajamento sincero.",
      },
      {
        quando: "Mês 3",
        texto:
          "Converse com seu pastor ou líder sobre este resultado e sobre como servir com essa sensibilidade.",
      },
    ],
    perguntas: [
      "Quando eu falo, as pessoas saem convencidas ou condenadas?",
      "Eu aceito que o que sinto seja conferido pela Bíblia e pela igreja?",
      "Estudo a Bíblia tanto quanto busco ouvir a Deus?",
    ],
  },
  evangelista: {
    inclinacao: "Evangelística",
    essencia: "leva as boas-novas a quem ainda não conhece Jesus.",
    quemVoce:
      "Seu coração bate pelas pessoas que ainda não conhecem Jesus. Falar da fé sai com naturalidade, você puxa conversa, faz amizade com quem está de fora e fica inquieto quando a igreja olha só para dentro.",
    saudavel:
      "Anuncia com alegria, sem pressão. Valoriza uma única conversa tanto quanto um grande evento. Celebra cada semente lançada, mesmo quando não vê o resultado, e leva quem chega para perto de quem vai cuidar dele.",
    cuidado:
      "Servir movido pela culpa (“se eu descansar, alguém se perde”). Medir o próprio valor por números. Pressionar as pessoas ou suavizar a mensagem para conseguir uma resposta. Começar muito e não acompanhar ninguém.",
    precisa:
      "De quem cuide e ensine quem chega: pastores e mestres. Você semeia, outros regam, e é Deus quem faz crescer. Precisa também de tempo a sós com Deus depois de servir.",
    ondeServir: [
      "Equipes de evangelismo e ações na rua",
      "Recepção e integração de visitantes",
      "Acompanhar novos convertidos nas primeiras semanas",
      "Evangelismo por música, esporte, internet ou ação social",
      "Projetos de missão e plantação de igrejas",
    ],
    passos: [
      {
        quando: "Esta semana",
        texto: "Tenha uma conversa sobre fé com alguém que não frequenta igreja.",
      },
      {
        quando: "Todo dia",
        texto: "Ore pelo nome de três pessoas que ainda não conhecem Jesus.",
      },
      {
        quando: "Mês 1",
        texto:
          "Troque a meta de “resultados” por uma meta de fidelidade: uma conversa de fé por semana.",
      },
      {
        quando: "Mês 2",
        texto:
          "Apresente quem você alcançou a alguém que vai acompanhar essa pessoa de perto.",
      },
      {
        quando: "Mês 3",
        texto:
          "Converse com seu pastor ou líder sobre este resultado e sobre como servir no alcance.",
      },
    ],
    perguntas: [
      "Estou falando de Jesus a partir da alegria ou da culpa?",
      "Eu gosto de conversar sobre Jesus com quem não crê, ou só gostaria de ver pessoas convertidas?",
      "Quem está cuidando das pessoas que eu alcancei?",
    ],
  },
  pastor: {
    inclinacao: "Pastoral",
    essencia: "cuida de pessoas para que ninguém se perca na multidão.",
    quemVoce:
      "Você carrega pessoas. Percebe quem sumiu, lembra das histórias, fica do lado de quem sofre e tem paciência para caminhar junto por muito tempo. As pessoas se abrem com você com facilidade.",
    saudavel:
      "Cuida sem se destruir. Tem limites e sabe dizer não. Forma outros cuidadores, em vez de ser o único. Fala a verdade em amor e fica feliz quando alguém já não precisa tanto de você.",
    cuidado:
      "Não saber dizer não. Precisar ser necessário. Sentir que tudo depende de você. Fugir das conversas difíceis para agradar. É o dom que mais se esgota, porque o cansaço dele se parece com fidelidade.",
    precisa:
      "De alguém que cuide de você. Quem cuida dos outros e não é cuidado por ninguém é a pessoa mais vulnerável do grupo. Precisa também de evangelistas, que tragam gente nova, e de apostólicos, que abram caminhos que você sozinho talvez não abriria.",
    ondeServir: [
      "Liderar ou auxiliar um pequeno grupo",
      "Acompanhar novos membros e novos convertidos",
      "Visitar quem está doente, afastado ou passando por luto",
      "Aconselhamento e discipulado pessoal, com supervisão",
      "Cuidado de crianças, adolescentes ou casais",
    ],
    passos: [
      {
        quando: "Esta semana",
        texto:
          "Diga um “não” necessário e marque uma conversa com alguém que cuide da sua alma.",
      },
      {
        quando: "Todo dia",
        texto:
          "Antes de cuidar dos outros, tenha um tempo com Deus só para você, sem pedidos.",
      },
      {
        quando: "Mês 1",
        texto:
          "Escolha duas ou três pessoas para acompanhar de perto e anote a data da próxima conversa com cada uma.",
      },
      {
        quando: "Mês 2",
        texto:
          "Ensine alguém a cuidar junto com você, para que o cuidado não dependa só de você.",
      },
      {
        quando: "Mês 3",
        texto:
          "Converse com seu pastor ou líder sobre este resultado e sobre onde servir cuidando de pessoas.",
      },
    ],
    perguntas: [
      "Quem cuida de mim hoje?",
      "Ouvir os problemas dos outros me renova ou me esgota?",
      "Eu preciso ser necessário?",
    ],
  },
  mestre: {
    inclinacao: "de Ensino",
    essencia: "firma a igreja na verdade da Palavra.",
    quemVoce:
      "Você ama entender a Palavra e explicá-la com clareza. Gosta de estudar com método, de ligar um texto ao outro, e se incomoda com ensino raso ou fora do contexto. Quando você explica, as pessoas entendem.",
    saudavel:
      "Estuda, pratica e só então ensina. Torna o difícil simples, ajuda os outros a estudar sozinhos e continua aprendendo. Recebe correção sem se defender.",
    cuidado:
      "Perfeccionismo (“nunca estou pronto”). Orgulho do conhecimento. Discutir pontos secundários. Saber muito sobre Deus e andar pouco com Ele. Ensinar de um jeito que só quem estuda muito acompanha.",
    precisa:
      "De continuar sendo aluno e de ter alguém que o ensine. Precisa de quem leve à prática o que você ensina (pastores) e de quem traga gente nova para aprender (evangelistas).",
    ondeServir: [
      "Classes bíblicas para crianças, jovens ou adultos",
      "Discipulado e mentoria de novos na fé",
      "Preparar estudos e materiais para grupos",
      "Formação de líderes e professores",
      "Ajudar irmãos com dúvidas sobre a Bíblia",
    ],
    passos: [
      {
        quando: "Esta semana",
        texto: "Leia a Bíblia um tempo sem preparar nada, só para encontrar Deus.",
      },
      {
        quando: "Todo dia",
        texto: "Coloque em prática uma coisa que você estudou antes de ensinar outra.",
      },
      { quando: "Mês 1", texto: "Ensine alguém a estudar um texto bíblico sozinho." },
      {
        quando: "Mês 2",
        texto:
          "Peça a alguém que assistiu você ensinar: “O que ficou claro e o que ficou difícil?”",
      },
      {
        quando: "Mês 3",
        texto:
          "Converse com seu pastor ou líder sobre este resultado e sobre onde servir ensinando.",
      },
    ],
    perguntas: [
      "Estou sendo transformado pelo que ensino?",
      "As pessoas aprendem de fato quando eu explico?",
      "Eu recebo crítica sem me defender?",
    ],
  },
};

/** "Inclinação mais forte: Pastoral e Apostólica". */
export function nomeInclinacao(d: Dom): string {
  return TEXTO_DOM[d].inclinacao;
}

const PARES: Record<string, string> = {
  "apostolo+profeta":
    "Você constrói com senso de direção: enxerga o caminho novo e também o que está errado no caminho atual. O risco é a urgência em dobro, que pode atropelar quem vai mais devagar. Você precisa de pessoas com coração pastoral ao seu lado e de tempo de escuta antes de decidir.",
  "apostolo+evangelista":
    "Você abre frentes para alcançar quem está de fora: missões, trabalhos novos, grupos que ainda não existem. O risco é começar demais e medir tudo em números. Você precisa de quem cuide e ensine as pessoas que chegam.",
  "apostolo+pastor":
    "Você constrói estruturas que cuidam de pessoas. O risco é carregar ao mesmo tempo o peso da visão e o peso das pessoas, e se esgotar. Você precisa delegar parte do cuidado e ter alguém que cuide de você.",
  "apostolo+mestre":
    "Você organiza caminhos de formação e lança alicerces sólidos de ensino. O risco é o controle somado ao perfeccionismo. Você precisa de evangelistas, que trazem gente nova, e de pastores, que trazem calor humano.",
  "profeta+evangelista":
    "Você anuncia com coragem e chama as pessoas a mudarem de vida. O risco é falar a partir da culpa ou da dureza. As palavras-chave para você são alegria e ternura, e você precisa de quem acolha as pessoas depois.",
  "profeta+pastor":
    "Você percebe o que está acontecendo por dentro das pessoas e cuida delas. É uma combinação muito boa para aconselhamento. O risco é absorver o peso de todos e se isolar. Você precisa de comunidade e de alguém que cuide de você.",
  "profeta+mestre":
    "Você une discernimento e base bíblica: corrige com a Palavra na mão. O risco é rigidez, espírito crítico e briga por questões secundárias. Você precisa de ternura e da convivência com pessoas de coração pastoral e evangelístico.",
  "evangelista+pastor":
    "Você traz pessoas e cuida delas depois: é a ponte entre quem chega e a família da fé. O risco é juntar a culpa de não alcançar todos com a sensação de que tudo depende de você. Você precisa de limites e de um ritmo de descanso.",
  "evangelista+mestre":
    "Você explica a fé com clareza para quem não crê e ajuda novos na fé a firmarem os pés. O risco é transformar o anúncio em debate. Você precisa de quem acompanhe as pessoas de perto e de tempo com Deus sem preparar nada.",
  "mestre+pastor":
    "Você cuida e ensina: é o perfil de quem discipula. Pessoas confiam em você para entender a Palavra e para atravessar uma fase difícil. O risco é virar a única fonte de cuidado e de resposta de um grupo inteiro. O caminho é formar outros e ser alimentado antes de alimentar.",
};

// Chave em ordem alfabética, para "a+b" e "b+a" darem no mesmo texto.
const chavePar = (a: string, b: string) => [a, b].sort().join("+");
const PARES_ORDENADOS = new Map(
  Object.entries(PARES).map(([k, v]) => {
    const [a, b] = k.split("+");
    return [chavePar(a, b), v];
  }),
);

/** Texto da combinação de dois dons, em qualquer ordem. */
export function textoCombinacao(a: Dom, b: Dom): string | null {
  return PARES_ORDENADOS.get(chavePar(a, b)) ?? null;
}

export type TextoTemperamento = {
  resumo: string;
  forcas: string;
  atencao: string;
  /** Os frutos do Espírito (Gl 5.22-23) que mais equilibram este jeito. */
  frutos: string;
  exemplo: string;
  /** Só para o líder: como acompanhar quem tem este jeito. */
  comoAcompanhar: string;
};

export const TEXTO_TEMPERAMENTO: Record<Temperamento, TextoTemperamento> = {
  sanguineo: {
    resumo: "Caloroso, comunicativo e animado. As pessoas são o seu combustível.",
    forcas:
      "Faz amizade com facilidade, alegra os ambientes, se emociona com os outros e contagia o grupo com entusiasmo. Acolhe bem quem chega.",
    atencao:
      "Começar muito e terminar pouco, prometer mais do que consegue cumprir, falar antes de pensar, se irritar de repente e mudar de humor conforme o ambiente.",
    frutos: "domínio próprio, fidelidade e paciência",
    exemplo:
      "Pedro é um retrato desse jeito: impulsivo, falante, apaixonado. Depois de transformado, foi a voz firme que anunciou Jesus no Pentecostes.",
    comoAcompanhar:
      "Valorize o entusiasmo em público e combine metas pequenas e concretas. Acompanhe de perto o que foi prometido: o sanguíneo esfria rápido quando ninguém pergunta.",
  },
  colerico: {
    resumo: "Decidido, prático e determinado. Gosta de metas e de resolver.",
    forcas:
      "Toma a frente quando o grupo está sem rumo, decide rápido, não desiste diante de obstáculos e faz as coisas acontecerem.",
    atencao:
      "Impaciência com quem é mais lento, falar duro ou com ironia quando contrariado, dificuldade de pedir desculpas e de depender dos outros, e atropelar sentimentos para chegar ao resultado.",
    frutos: "amor, bondade e mansidão",
    exemplo:
      "Paulo é um retrato desse jeito: incansável, corajoso, às vezes duro. Transformado, a mesma força virou cuidado pelas igrejas.",
    comoAcompanhar:
      "Dê desafio e responsabilidade real, com espaço para decidir. Corrija em particular e com objetividade. Ajude-o a perceber as pessoas que ficaram feridas no caminho.",
  },
  melancolico: {
    resumo: "Profundo, sensível e caprichoso. Sente e pensa tudo com intensidade.",
    forcas:
      "Faz as coisas bem feitas, planeja com cuidado, percebe o que os outros deixam passar, é fiel a poucos e bons amigos e se emociona com o que é belo.",
    atencao:
      "Remoer erros, se magoar com o que dizem, se retirar quando desanima, ser crítico demais consigo e com os outros e travar no “e se der errado?”.",
    frutos: "alegria, paz e fé",
    exemplo:
      "Moisés é um retrato desse jeito: cuidadoso, sensível, cheio de dúvidas sobre si mesmo. Mesmo assim Deus o usou para conduzir um povo inteiro.",
    comoAcompanhar:
      "Reconheça o capricho com palavras específicas. Corrija sempre em particular e com calma. Fique atento a períodos de desânimo e procure a pessoa quando ela sumir.",
  },
  fleumatico: {
    resumo: "Calmo, estável e conciliador. Traz paz por onde passa.",
    forcas:
      "Mantém a calma quando todos estão nervosos, escuta bem, faz as pazes, é constante no que faz e tem bom humor discreto.",
    atencao:
      "Esperar que alguém tome a iniciativa, demorar para decidir, evitar tarefas novas e fugir dos conflitos que precisam ser enfrentados.",
    frutos: "fé, perseverança e coragem para agir",
    exemplo:
      "Abraão é um retrato desse jeito: tranquilo, pacificador, às vezes hesitante. Quando confiou em Deus, saiu sem saber para onde ia.",
    comoAcompanhar:
      "Convide pessoalmente: o fleumático raramente se oferece sozinho. Dê prazos claros e encoraje cada passo dado. Ele rende muito quando sabe que alguém conta com ele.",
  },
};

/** Dom × temperamento: como cada jeito tende a exercer cada dom. */
export const CRUZAMENTO: Record<
  Dom,
  Record<Temperamento, { forca: string; cuidado: string }>
> = {
  apostolo: {
    sanguineo: {
      forca: "abrir portas com simpatia e unir grupos diferentes",
      cuidado: "começar muitas frentes e não firmar nenhuma",
    },
    colerico: {
      forca: "ser pioneiro persistente, que não teme oposição",
      cuidado:
        "seguir o próprio plano contra o conselho dos irmãos e deixar feridos pelo caminho",
    },
    melancolico: {
      forca: "planejar bem e permanecer até o fim do que começou",
      cuidado: "travar no “e se der errado?” e não delegar",
    },
    fleumatico: {
      forca: "construir sem criar conflito e permanecer quando os outros desistem",
      cuidado: "esperar demais para dar o primeiro passo",
    },
  },
  profeta: {
    sanguineo: {
      forca: "falar com coragem e calor humano",
      cuidado: "falar antes de ouvir a Deus e se arrepender depois",
    },
    colerico: {
      forca: "confrontar o erro de frente, sem medo",
      cuidado: "dureza e ironia, e confundir a própria vontade com a de Deus",
    },
    melancolico: {
      forca: "sentir profundamente o pecado e a injustiça",
      cuidado: "amargura e desânimo depois da batalha",
    },
    fleumatico: {
      forca: "observar com calma e ver o que ninguém viu",
      cuidado: "ficar de espectador e não falar quando deveria",
    },
  },
  evangelista: {
    sanguineo: {
      forca: "contagiar, puxar conversa e testemunhar com alegria",
      cuidado: "entusiasmo sem preparo e falar mais de si do que de Jesus",
    },
    colerico: {
      forca: "ser ousado, direto e convincente",
      cuidado: "pressionar as pessoas e tratá-las como meta",
    },
    melancolico: {
      forca: "perseverar com quem os outros já desistiram",
      cuidado: "achar que não sabe falar e nunca se sentir pronto",
    },
    fleumatico: {
      forca: "explicar com calma e lógica, alcançando quem desconfia de gente falante",
      cuidado: "esperar para sempre pela “hora certa”",
    },
  },
  pastor: {
    sanguineo: {
      forca: "acolher, visitar, consolar e chorar com quem chora",
      cuidado:
        "prometer e não cumprir, e esquecer quem precisa de acompanhamento contínuo",
    },
    colerico: {
      forca: "cuidar com visão e resolver os problemas das pessoas",
      cuidado: "ferir com a língua e atropelar quem é mais lento",
    },
    melancolico: {
      forca: "cuidar com fidelidade e atenção a cada detalhe da vida das pessoas",
      cuidado: "carregar tudo sozinho até se esgotar e se abater com críticas",
    },
    fleumatico: {
      forca: "escutar, aconselhar e trazer paz, com presença estável",
      cuidado: "evitar o conflito que precisa ser enfrentado",
    },
  },
  mestre: {
    sanguineo: {
      forca: "ensinar com vida, exemplos e histórias que prendem a atenção",
      cuidado: "improvisar e estudar pouco",
    },
    colerico: {
      forca: "ensinar de forma prática e aplicada à vida",
      cuidado: "ser exigente demais e impaciente com quem aprende devagar",
    },
    melancolico: {
      forca: "ensinar com profundidade, preparo e fidelidade ao texto",
      cuidado: "ficar abstrato demais e atrasar por perfeccionismo",
    },
    fleumatico: {
      forca: "ensinar com clareza, ordem e paciência",
      cuidado: "falta de entusiasmo e preparar em cima da hora",
    },
  },
};

export const TEXTO_MOMENTO: Record<FaixaMomento, { titulo: string; texto: string }> = {
  florescendo: {
    titulo: "Você está servindo descansado",
    texto:
      "Suas respostas mostram que você tem servido a partir da comunhão com Deus, e não do cansaço. Proteja esse ritmo: um tempo de descanso por semana e um tempo com Deus sem agenda.",
  },
  alerta: {
    titulo: "Há sinais de cansaço",
    texto:
      "Suas respostas mostram sinais de cansaço. Volte ao básico: durma, alimente-se bem, separe um tempo de descanso de verdade e tenha uma conversa sincera com alguém de confiança. Servir não deveria custar a sua alma.",
  },
  esgotando: {
    titulo: "Você está se esgotando",
    texto:
      "Suas respostas mostram sinais fortes de esgotamento. Elias também chegou ao limite depois de uma grande vitória, e Deus não o repreendeu: deu pão, sono e tempo. Procure seu pastor ou líder ainda esta semana, e considere diminuir o ritmo por um período. Pedir ajuda não é falta de fé.",
  },
};

export const AVISO_DESANIMO =
  "Você marcou que sempre tem dias de desânimo em que prefere ficar sozinho. Se esse desânimo é frequente ou pesado, converse com seu pastor ou líder e também com um profissional de saúde. Cuidar da mente e das emoções não é falta de fé.";

export const AVISO_TEMPERAMENTO =
  "Os quatro temperamentos são uma ideia antiga para descrever o jeito de ser das pessoas. Não são uma medida científica nem um diagnóstico: servem para você pensar sobre o seu jeito, ver seus pontos fortes e cuidar dos pontos fracos. Todo mundo tem um pouco de cada um, e nenhum é melhor que o outro. Seu jeito explica muita coisa, mas não serve de desculpa e não decide para onde Deus vai chamar você.";

/** Os dons com menos pontos: "pessoas que você precisa ter por perto". */
export function donsQueComplementam(pontos: Record<Dom, number>, n = 2): Dom[] {
  return DONS.map((d) => d.chave)
    .sort((a, b) => pontos[a] - pontos[b])
    .slice(0, n);
}
