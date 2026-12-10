import { describe, expect, it } from "vitest";
import {
  DONS,
  destaquesDoResultado,
  FAIXAS_DOM,
  montarResultado,
  pontuar,
} from "@/lib/dons";
import {
  destacarTemperamento,
  faixaMomento,
  intensidade,
  MAX_MOMENTO,
  MAX_TEMPERAMENTO,
  PERGUNTA_DESANIMO,
  PERGUNTAS_TEMPERAMENTO,
  pontuarPerfil,
  QTD_MOMENTO,
  QTD_TEMPERAMENTO,
  TEMPERAMENTOS,
  type Temperamento,
  TOTAL_PERFIL,
  validarPerfil,
} from "@/lib/dons-perfil";
import {
  ABERTURA,
  AVISO_TEMPERAMENTO,
  CRUZAMENTO,
  donsQueComplementam,
  TEXTO_DOM,
  TEXTO_TEMPERAMENTO,
  textoCombinacao,
} from "@/lib/dons-relatorio";

const zeros = () => Array<number>(TOTAL_PERFIL).fill(0);
/** Marca `valor` em todas as frases de um temperamento. */
function so(t: Temperamento, valor = 4): number[] {
  const r = zeros();
  PERGUNTAS_TEMPERAMENTO.forEach((p, i) => {
    if (p.t === t) r[i] = valor;
  });
  return r;
}

describe("estrutura da parte opcional", () => {
  it("tem 32 frases de temperamento (8 de cada) e 6 de cansaço", () => {
    expect(QTD_TEMPERAMENTO).toBe(32);
    expect(QTD_MOMENTO).toBe(6);
    expect(TOTAL_PERFIL).toBe(38);
    for (const t of TEMPERAMENTOS) {
      expect(PERGUNTAS_TEMPERAMENTO.filter((p) => p.t === t.chave)).toHaveLength(8);
    }
    expect(MAX_TEMPERAMENTO).toBe(32);
    expect(MAX_MOMENTO).toBe(24);
  });

  it("a frase de alerta de desânimo é mesmo a de desânimo", () => {
    expect(PERGUNTAS_TEMPERAMENTO[PERGUNTA_DESANIMO].texto).toMatch(/desânimo/);
  });
});

describe("validarPerfil", () => {
  it("aceita pular a parte opcional", () => {
    expect(validarPerfil(undefined)).toBeNull();
    expect(validarPerfil(null)).toBeNull();
  });
  it("aceita 38 notas de 0 a 4", () => {
    expect(validarPerfil(zeros())).toHaveLength(38);
  });
  it("recusa tamanho errado, fora da escala e não inteiro", () => {
    expect(validarPerfil([1, 2, 3])).toBe("invalido");
    expect(validarPerfil([...zeros().slice(1), 5])).toBe("invalido");
    expect(validarPerfil([...zeros().slice(1), 1.5])).toBe("invalido");
    expect(validarPerfil("tudo 4")).toBe("invalido");
  });
});

describe("temperamento", () => {
  it("soma cada frase no seu temperamento", () => {
    const r = pontuarPerfil(so("melancolico"));
    expect(r.temperamento.pontos).toEqual({
      sanguineo: 0,
      colerico: 0,
      melancolico: 32,
      fleumatico: 0,
    });
    expect(r.temperamento.principais).toEqual(["melancolico"]);
    expect(r.temperamento.equilibrado).toBe(false);
  });

  it("aponta o secundário quando ele se destaca do terceiro", () => {
    expect(
      destacarTemperamento({
        sanguineo: 4,
        colerico: 10,
        melancolico: 26,
        fleumatico: 20,
      }),
    ).toEqual({
      principais: ["melancolico"],
      secundario: "fleumatico",
      equilibrado: false,
    });
  });

  it("não inventa secundário quando o segundo e o terceiro estão colados", () => {
    expect(
      destacarTemperamento({
        sanguineo: 4,
        colerico: 19,
        melancolico: 26,
        fleumatico: 20,
      }).secundario,
    ).toBeNull();
  });

  it("não inventa secundário fraco demais perto do principal", () => {
    expect(
      destacarTemperamento({
        sanguineo: 2,
        colerico: 8,
        melancolico: 30,
        fleumatico: 14,
      }).secundario,
    ).toBeNull();
  });

  it("empate no topo (2 pontos ou menos) vira perfil combinado", () => {
    expect(
      destacarTemperamento({
        sanguineo: 24,
        colerico: 22,
        melancolico: 10,
        fleumatico: 8,
      }),
    ).toEqual({
      principais: ["sanguineo", "colerico"],
      secundario: null,
      equilibrado: false,
    });
  });

  it("quatro barras próximas viram perfil equilibrado", () => {
    expect(
      destacarTemperamento({
        sanguineo: 16,
        colerico: 18,
        melancolico: 20,
        fleumatico: 17,
      }),
    ).toEqual({ principais: [], secundario: null, equilibrado: true });
  });

  it("classifica a intensidade de cada barra", () => {
    expect(intensidade(32)).toBe("forte");
    expect(intensidade(22)).toBe("forte");
    expect(intensidade(21)).toBe("presente");
    expect(intensidade(13)).toBe("presente");
    expect(intensidade(5)).toBe("pouco");
  });
});

describe("termômetro de cansaço e alertas", () => {
  it("separa as três faixas", () => {
    expect(faixaMomento(0)).toBe("florescendo");
    expect(faixaMomento(8)).toBe("florescendo");
    expect(faixaMomento(9)).toBe("alerta");
    expect(faixaMomento(15)).toBe("alerta");
    expect(faixaMomento(16)).toBe("esgotando");
    expect(faixaMomento(24)).toBe("esgotando");
  });

  it("esgotamento acende o alerta para o líder", () => {
    const r = zeros();
    for (let i = QTD_TEMPERAMENTO; i < TOTAL_PERFIL; i++) r[i] = 3;
    const p = pontuarPerfil(r);
    expect(p.momento.pontos).toBe(18);
    expect(p.alertas).toEqual(["esgotamento"]);
  });

  it("“sempre” na frase de desânimo acende o alerta", () => {
    const r = zeros();
    r[PERGUNTA_DESANIMO] = 4;
    expect(pontuarPerfil(r).alertas).toEqual(["desanimo"]);
    r[PERGUNTA_DESANIMO] = 3;
    expect(pontuarPerfil(r).alertas).toEqual([]);
  });
});

describe("textos do relatório", () => {
  const LIVROS = /Parach|LaHaye|Wagner|Storms|Blueprint|Hirsch|Littauer/i;

  it("todo dom tem todos os blocos preenchidos", () => {
    for (const d of DONS) {
      const t = TEXTO_DOM[d.chave];
      for (const campo of [
        t.inclinacao,
        t.essencia,
        t.quemVoce,
        t.saudavel,
        t.cuidado,
        t.precisa,
      ]) {
        expect(campo.length).toBeGreaterThan(5);
      }
      expect(t.ondeServir.length).toBeGreaterThanOrEqual(4);
      expect(t.passos).toHaveLength(5);
      expect(t.perguntas.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("toda combinação de dois dons tem texto, em qualquer ordem", () => {
    for (const a of DONS)
      for (const b of DONS) {
        if (a.chave === b.chave) continue;
        expect(textoCombinacao(a.chave, b.chave)).toBeTruthy();
        expect(textoCombinacao(a.chave, b.chave)).toBe(
          textoCombinacao(b.chave, a.chave),
        );
      }
  });

  it("todo dom tem texto com todo temperamento", () => {
    for (const d of DONS)
      for (const t of TEMPERAMENTOS) {
        expect(CRUZAMENTO[d.chave][t.chave].forca).toBeTruthy();
        expect(CRUZAMENTO[d.chave][t.chave].cuidado).toBeTruthy();
        expect(TEXTO_TEMPERAMENTO[t.chave].comoAcompanhar).toBeTruthy();
      }
  });

  it("não cita livro nem autor (decisão do Bruno, 10/12/2026)", () => {
    const tudo = JSON.stringify([
      ABERTURA,
      AVISO_TEMPERAMENTO,
      TEXTO_DOM,
      TEXTO_TEMPERAMENTO,
      CRUZAMENTO,
      DONS.flatMap((a) => DONS.map((b) => textoCombinacao(a.chave, b.chave))),
    ]);
    expect(tudo).not.toMatch(LIVROS);
  });

  it("nenhuma faixa promete cargo, ofício ou autoridade", () => {
    for (const f of FAIXAS_DOM) expect(f.texto).not.toMatch(/ofício|autoridade/i);
  });

  it("os dons que complementam são os de menor pontuação", () => {
    expect(
      donsQueComplementam({
        apostolo: 58,
        profeta: 71,
        pastor: 104,
        mestre: 92,
        evangelista: 49,
      }),
    ).toEqual(["evangelista", "apostolo"]);
  });

  it("lê primário e secundário do retrato gravado", () => {
    const r = Array<number>(160).fill(0);
    for (let n = 1; n <= 150; n++) {
      if (n % 5 === 3) r[9 + n] = 4; // pastor
      if (n % 5 === 4) r[9 + n] = 2; // mestre
    }
    expect(destaquesDoResultado(montarResultado(pontuar(r)))).toEqual({
      primarios: ["pastor"],
      secundarios: ["mestre"],
    });
  });
});
