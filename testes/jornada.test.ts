import { describe, expect, it } from "vitest";
import {
  type DiaJornada,
  dataPorExtenso,
  decidir,
  montarMensagem,
} from "@/lib/jornada";

// =============================================================
// A mensagem das 5h sai sem ninguém conferir (issue #304). O que não
// pode acontecer: grupo receber link que não abre, ou texto fora do
// modelo que o Bruno aprovou.
// =============================================================

const DIA_1: DiaJornada = {
  data: "2027-01-01",
  dia: 1,
  referencia: "Gênesis 1 a 7",
  verso: "No princípio, Deus criou os céus e a terra.",
  verso_ref: "Gênesis 1:1",
  youtube_id: "abcdefghijk",
};
const as = (h: number, m: number) => h * 60 + m;

describe("mensagem do grupo", () => {
  it("segue o modelo aprovado", () => {
    expect(montarMensagem(DIA_1)).toBe(
      `*Jornada 180° · Dia 1*
Sexta-feira, 1º de janeiro

📖 *Leitura de hoje:* Gênesis 1 a 7

_“No princípio, Deus criou os céus e a terra.”_
Gênesis 1:1

🎧 Ouça aqui:
https://youtu.be/abcdefghijk

Mande para alguém que também quer ler a Bíblia este ano.`,
    );
  });

  it("troca as aspas de dentro do versículo por simples", () => {
    const m = montarMensagem({ ...DIA_1, verso: "Ele disse: “Vá.”" });
    expect(m).toContain("_“Ele disse: ‘Vá.’”_");
  });

  it("não monta leitura sem vídeo", () => {
    expect(() => montarMensagem({ ...DIA_1, youtube_id: null })).toThrow();
  });

  it("escreve a data por extenso", () => {
    expect(dataPorExtenso("2027-06-16")).toBe("Quarta-feira, 16 de junho");
  });
});

describe("decisão a cada disparo", () => {
  it("envia quando o vídeo está no ar", () => {
    expect(decidir(DIA_1, true, as(5, 0)).acao).toBe("enviar");
  });
  it("nunca envia antes das 5h", () => {
    expect(decidir(DIA_1, true, as(4, 59)).acao).toBe("esperar");
  });
  it("espera o vídeo que ainda não abriu e avisa depois da tolerância", () => {
    expect(decidir(DIA_1, false, as(5, 15)).acao).toBe("esperar");
    expect(decidir(DIA_1, false, as(5, 20)).acao).toBe("avisar");
  });
  it("sem vídeo cadastrado, avisa em vez de enviar", () => {
    const p = decidir({ ...DIA_1, youtube_id: null }, false, as(5, 30));
    expect(p).toEqual({ acao: "avisar", motivo: "o vídeo do dia não foi cadastrado" });
  });
});
