// Texto do envio do relatório do Teste de Dons ao pastor da pessoa
// (issue #298). Fica separado da assinatura do link
// (lib/dons-pastor-assinatura.ts) porque roda no navegador.

/** Texto que vai no WhatsApp para o pastor. */
export function mensagemParaPastor({
  pastor,
  pessoa,
  url,
}: {
  pastor: string;
  pessoa: string;
  url: string;
}): string {
  const saudacao = pastor.trim() ? `Olá, ${pastor.trim()}! ` : "Olá! ";
  return (
    `${saudacao}Segue o relatório do Teste de Dons Ministeriais de ${pessoa.trim()}. ` +
    "Ele mostra as inclinações, onde pode servir, o temperamento e o momento que está vivendo, " +
    `com um quadro de orientações para quem acompanha: ${url}`
  );
}
