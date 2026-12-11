import { createHmac, timingSafeEqual } from "node:crypto";

// Relatório do Teste de Dons para o pastor da pessoa (issue #298).
//
// O pastor recebe o MESMO endereço do relatório pessoal com um `?p=` a
// mais. Esse `p` é uma assinatura da chave do relatório feita com um
// segredo do servidor: só quem recebeu o link do master tem a versão
// com o quadro de acompanhamento. A pessoa, com o endereço dela, nunca
// vê esse quadro, e não consegue fabricar a assinatura a partir da
// própria chave. Sem tabela nova e sem login para o pastor.

const PREFIXO = "dons-pastor:v1:";

/** Assinatura curta (128 bits) da chave do relatório. */
export function assinarPastor(chave: string, segredo: string): string {
  return createHmac("sha256", PREFIXO + segredo)
    .update(chave)
    .digest("base64url")
    .slice(0, 22);
}

/** Confere a assinatura sem vazar tempo de comparação. */
export function assinaturaPastorValida(
  chave: string,
  assinatura: string | null | undefined,
  segredo: string,
): boolean {
  if (!segredo || !assinatura || assinatura.length !== 22) return false;
  const certa = Buffer.from(assinarPastor(chave, segredo));
  const veio = Buffer.from(assinatura);
  return certa.length === veio.length && timingSafeEqual(certa, veio);
}
