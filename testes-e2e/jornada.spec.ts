import { expect, test } from "@playwright/test";

// Os códigos QR da cartilha impressa da Jornada 180° dependem destes
// endereços. Se um deles sumir, a cartilha que já está na mão das
// pessoas para de funcionar — e papel não tem como corrigir.

test("os códigos da cartilha levam aos vídeos e ao grupo", async ({ request }) => {
  const ouvir = await request.get("/jornada/ouvir", { maxRedirects: 0 });
  expect(ouvir.status()).toBe(307);
  expect(ouvir.headers().location).toContain("youtube.com/playlist?list=");

  const grupo = await request.get("/jornada/grupo", { maxRedirects: 0 });
  expect(grupo.status()).toBe(307);
  expect(grupo.headers().location).toContain("chat.whatsapp.com/");
});

for (const caminho of ["/jornada/cartilha", "/jornada/folha"]) {
  test(`${caminho} abre o PDF para imprimir`, async ({ request }) => {
    const r = await request.get(caminho);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("application/pdf");
    expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });
}
