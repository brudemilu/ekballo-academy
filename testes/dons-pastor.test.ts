import { describe, expect, it } from "vitest";
import { mensagemParaPastor } from "@/lib/dons-pastor";
import { assinarPastor, assinaturaPastorValida } from "@/lib/dons-pastor-assinatura";

// Link do relatório para o pastor (issue #298).
describe("assinatura do link do pastor", () => {
  const segredo = "segredo-de-teste";

  it("é estável, curta e segura para URL", () => {
    const a = assinarPastor("abc123", segredo);
    expect(a).toBe(assinarPastor("abc123", segredo));
    expect(a).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });

  it("muda com a chave e com o segredo", () => {
    const a = assinarPastor("abc123", segredo);
    expect(assinarPastor("abc124", segredo)).not.toBe(a);
    expect(assinarPastor("abc123", "outro")).not.toBe(a);
  });

  it("aceita só a assinatura certa daquela chave", () => {
    const a = assinarPastor("abc123", segredo);
    expect(assinaturaPastorValida("abc123", a, segredo)).toBe(true);
    expect(assinaturaPastorValida("outra", a, segredo)).toBe(false);
    expect(assinaturaPastorValida("abc123", "x".repeat(22), segredo)).toBe(false);
    expect(assinaturaPastorValida("abc123", a.slice(1), segredo)).toBe(false);
    expect(assinaturaPastorValida("abc123", undefined, segredo)).toBe(false);
  });

  it("sem segredo no servidor, nada vale", () => {
    expect(assinaturaPastorValida("abc123", assinarPastor("abc123", ""), "")).toBe(
      false,
    );
  });
});

describe("mensagem para o pastor", () => {
  it("cumprimenta o pastor, nomeia a pessoa e leva o link", () => {
    const m = mensagemParaPastor({
      pastor: " Pr. Esdras ",
      pessoa: "Miguel Fernandes",
      url: "https://x/dons/resultado/k?p=a",
    });
    expect(m.startsWith("Olá, Pr. Esdras! ")).toBe(true);
    expect(m).toContain("Miguel Fernandes");
    expect(m.endsWith("https://x/dons/resultado/k?p=a")).toBe(true);
  });

  it("sem nome do pastor, cumprimenta sem nome", () => {
    expect(mensagemParaPastor({ pastor: "", pessoa: "A", url: "u" })).toMatch(/^Olá! /);
  });
});
