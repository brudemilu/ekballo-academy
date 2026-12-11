import { expect, type Page, test } from "@playwright/test";

// =============================================================
// Teste de fumaça: as telas principais do discípulo abrem, mostram
// o conteúdo certo e não soltam erro de JavaScript.
//
// A regra que mantém isto útil ao longo do tempo: verificar o que o
// ALUNO vê — um título, um livro na estante, um versículo — e não a
// estrutura interna da página. Teste amarrado a nome de classe
// quebra a cada ajuste de visual e é abandonado em três meses.
// =============================================================

/** Falha o teste se a página soltar erro de JavaScript. */
function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    // Falha de rede de recurso externo (fonte, imagem de fora) não é
    // defeito do app e polui o resultado.
    if (/favicon|net::ERR_|Failed to load resource/i.test(t)) return;
    erros.push(t);
  });
  return erros;
}

test.describe("telas do discípulo", () => {
  test("o painel abre e mostra a saudação e os atalhos", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/dashboard");

    await expect(page.getByText(/bem-vindo de volta/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /minhas anotações/i })).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a temática lista as mesas e cada uma leva à leitura", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/cursos/fundamentos-do-discipulado");

    await expect(
      page.getByRole("heading", { name: /fundamentos do discipulado/i }),
    ).toBeVisible();

    const mesas = page.locator("a.linha-nav");
    await expect(mesas.first()).toBeVisible();
    expect(await mesas.count()).toBeGreaterThan(0);

    await mesas.first().click();
    await expect(page).toHaveURL(/\/aulas\//);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("no guia, o versículo e a leitura indicada abrem sem sair da página", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/cursos/perspectivas/aulas/persp-guia-1");

    // Versículo (issue #282): abre perto da referência e fecha com Esc.
    await page.getByRole("button", { name: "Gênesis 1.1-3" }).click();
    const popup = page.getByRole("dialog");
    await expect(popup.getByText(/no princípio criou deus/i)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup).toHaveCount(0);

    // "Leia Stott (cap. 3…)" (issue #283): a leitura abre ao lado do guia.
    await page.getByRole("button", { name: /leia stott/i }).click();
    const lado = page.getByRole("complementary", { name: /leitura ao lado/i });
    await expect(lado.getByText(/a promessa feita a abraão/i)).toBeVisible();
    await expect(page).toHaveURL(/persp-guia-1/);
    await lado.getByRole("button", { name: /fechar a leitura/i }).click();
    await expect(lado).toHaveCount(0);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a estante abre e explica o que fazer quando está vazia", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/biblioteca");

    // Tela vazia é convite à ação, não beco sem saída — a cópia tem
    // que dizer o próximo passo.
    await expect(page.getByRole("link", { name: /ver temáticas/i })).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a Bíblia abre e o seletor de livro carrega", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/anotacoes");

    const livro = page.locator("select").first();
    await expect(livro).toBeVisible();
    // A lista vem da API: se não carregar, o seletor fica só com o
    // rótulo e o aluno não chega ao texto.
    await expect(livro.locator("option")).not.toHaveCount(1);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });
});

test.describe("acessibilidade mínima", () => {
  test("o Tab leva a foco em elemento interativo, com marca visível", async ({
    page,
  }) => {
    await page.goto("/cursos/fundamentos-do-discipulado");

    // Duas coisas separadas, porque falham por motivos diferentes:
    // 1) o Tab precisa CHEGAR a algo interativo (não ficar preso no body);
    // 2) o que recebeu foco precisa MOSTRAR que recebeu.
    //
    // Não afirmo nada sobre o anel padrão do navegador: ele varia entre
    // navegador e versão, e um teste amarrado a esse detalhe passa a
    // falhar sozinho. O que este projeto controla é o anel próprio,
    // definido em `.pressiona:focus-visible` / `.linha-nav:focus-visible`.
    let foco = null;
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      foco = await page.evaluate(() => {
        const a = document.activeElement;
        if (!a || a === document.body) return null;
        const e = getComputedStyle(a);
        return {
          tag: a.tagName,
          nossa: a.classList.contains("linha-nav") || a.classList.contains("pressiona"),
          temMarca: e.outlineStyle !== "none" || e.boxShadow !== "none",
        };
      });
      if (foco?.nossa) break;
    }

    expect(foco, "o Tab não chegou a nenhum elemento interativo").not.toBeNull();
    expect(foco?.temMarca, "o elemento focado não mostra nenhuma marca de foco").toBe(
      true,
    );
  });

  test("a página declara o idioma, sem o que a hifenização não funciona", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page.locator("html")).toHaveAttribute("lang", /pt/i);
  });
});

test.describe("novos cadastros (admin)", () => {
  // Issue #217: o líder precisa ver quem chegou sem procurar na lista.
  test("a lista de discípulos mostra quem aguarda liberação e deixa liberar", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/alunos");

    await expect(page.getByRole("heading", { name: "Novos cadastros" })).toBeVisible();
    await expect(page.getByText(/1 pessoa aguardando a sua liberação/i)).toBeVisible();

    await page
      .getByRole("button", { name: /liberar acesso de lucas fernandes/i })
      .click();
    await expect(page.getByText(/acesso liberado/i)).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("o painel do admin avisa que há cadastro esperando", async ({ page }) => {
    await page.goto("/admin");
    const aviso = page.getByRole("link", {
      name: /pessoa aguardando a sua liberação/i,
    });
    await expect(aviso).toBeVisible();
    await expect(aviso).toHaveAttribute("href", "/admin/alunos#novos");
  });
});

test.describe("alerta de queda do WhatsApp (admin)", () => {
  // Issue #226: quando o WhatsApp cai, quem avisa é o push do aplicativo.
  test("a aba Conexão deixa ativar o aviso e enviar um teste", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/mensagens");
    await page.getByRole("button", { name: /conexão/i }).click();

    await expect(
      page.getByRole("heading", { name: "Aviso de queda no celular" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Enviar um aviso de teste" }).click();
    await expect(page.getByText(/teste enviado/i)).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });
});

test.describe("Instagram do ministério (admin)", () => {
  test("o calendário abre na semana e guarda uma ideia nova", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=calendario");

    await expect(page.getByRole("button", { name: /esta semana/i })).toBeVisible();
    await expect(page.getByText(/dias com algo planejado/i)).toBeVisible();
    // Ideia sem data do mock fica na coluna "Sem data".
    await expect(page.getByText(/convite para a próxima turma/i)).toBeVisible();

    await page.getByRole("button", { name: "+ Ideia" }).last().click();
    // Título único: desktop e celular rodam contra o mesmo servidor, e a
    // ideia de um aparece na tela do outro.
    const titulo = `Ideia de fumaça ${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await page.getByLabel("Título").fill(titulo);
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText(titulo)).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("o calendário marca as datas cristãs no dia em que caem", async ({ page }) => {
    const erros = vigiarErros(page);
    // Semana fixa, para o teste não depender do dia em que roda: a Semana
    // Santa de 2026 (Sexta-feira Santa dia 3, Páscoa dia 5 de abril).
    await page.goto("/admin/instagram?aba=calendario&semana=2026-04-05");

    await expect(page.getByText("✝ Sexta-feira Santa")).toBeVisible();
    await expect(page.getByText("✝ Páscoa")).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Criar mantém o estúdio de carrossel", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=criar");

    await expect(
      page.getByRole("heading", { name: /agendados e rascunhos/i }),
    ).toBeVisible();

    // "Só tenho a ideia": o campo vira uma frase e o aviso de responsabilidade aparece.
    await page.getByRole("button", { name: /só tenho a ideia/i }).click();
    await expect(page.getByLabel("Sua ideia, em uma frase")).toBeVisible();
    await expect(
      page.getByText(/o texto é dela, a responsabilidade é sua/i),
    ).toBeVisible();

    // Os modelos de texto: escolher um explica o que ele é, e a imagem sai
    // de verdade (sem foto e sem IA, então dá para conferir aqui).
    await page.getByRole("button", { name: "Checklist", exact: true }).click();
    await expect(page.getByText(/não usa imagem de IA/i)).toBeVisible();
    const imagem = await page.request.get(
      `/api/og/instagram?modelo=checklist&verso=${encodeURIComponent("Antes de discipular; ore; ouça; abra a Bíblia")}`,
    );
    expect(imagem.status()).toBe(200);
    expect(imagem.headers()["content-type"]).toContain("image/png");

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("trocar de conta troca os dados, e a outra conta começa vazia", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=calendario");

    // Abre na conta principal, com as ideias dela.
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "@brunofesantos",
    );
    await expect(page.getByText(/convite para a próxima turma/i)).toBeVisible();

    // Na segunda conta, nada da primeira aparece — e a tela avisa que falta o token.
    await page.getByRole("button", { name: /2ª Região/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("2ª Região");
    await expect(page.getByText(/convite para a próxima turma/i)).toHaveCount(0);
    await expect(
      page.getByText(/ainda não está conectada ao Instagram/i),
    ).toBeVisible();

    // O que nasce nela fica nela.
    await page.getByRole("button", { name: "+ Ideia" }).last().click();
    const titulo = `Ideia da região ${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await page.getByLabel("Título").fill(titulo);
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText(titulo)).toBeVisible();

    await page.getByRole("button", { name: /@brunofesantos/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "@brunofesantos",
    );
    await expect(page.getByText(/convite para a próxima turma/i)).toBeVisible();
    await expect(page.getByText(titulo)).toHaveCount(0);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("na segunda conta, a prévia da arte leva a logo dela", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=criar");
    await page.getByRole("button", { name: /2ª Região/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("2ª Região");

    // Um rascunho pronto, sem depender da IA para montar os slides.
    const legenda = `Rascunho da região ${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const status = await page.evaluate(async (legenda) => {
      const r = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conteudo: "teste",
          legenda,
          slides: [
            {
              texto: "Antes de discipular",
              prompt: "",
              modo: "dourado",
              cor: "#C9A961",
              fonte: "anton",
              seed: 1,
            },
          ],
        }),
      });
      return r.status;
    }, legenda);
    expect(status).toBe(200);

    await page.reload();
    await expect(page.getByText(legenda)).toBeVisible();
    await page
      .getByRole("button", { name: /ver \/ editar/i })
      .first()
      .click();
    // A conta de demonstração tem logo: a arte leva a logo no lugar da assinatura escrita.
    await expect(page.locator('img[src*="semmarca=1"]').first()).toBeVisible();
    // …e nas cores dela (o vermelho da logo como destaque).
    await expect(page.locator('img[src*="pd=E73C3E"]').first()).toBeVisible();
    await expect(page.locator('img[src*="logo=%2Fmarcas%2F"]').first()).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Contas recusa a chave do aplicativo colada no lugar do token", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=contas");

    await expect(
      page.getByRole("heading", { name: /adicionar uma conta/i }),
    ).toBeVisible();
    const nome = `Conta de fumaça ${Date.now()}`;
    await page.getByLabel("Nome no painel").last().fill(nome);
    await page
      .getByLabel(/token do instagram \(opcional agora\)/i)
      .fill("47a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5");
    await page.getByRole("button", { name: "Adicionar conta" }).click();

    await expect(page.getByText(/parece a chave secreta do aplicativo/i)).toBeVisible();
    // Token recusado não deixa conta pela metade.
    await expect(page.getByRole("heading", { name: nome })).toHaveCount(0);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Perfil abre e guarda um criador de referência", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=perfil");

    await expect(
      page.getByRole("heading", { name: /seu copiloto conhece o ministério/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /criadores que você admira/i }),
    ).toBeVisible();

    const criador = `@fumaca_${Date.now()}`;
    await page.getByLabel("Nome ou @").fill(criador);
    await page.getByRole("button", { name: "+ Adicionar criador" }).click();
    await expect(page.getByRole("heading", { name: criador })).toBeVisible();
    // Sem exemplos colados, a análise fica indisponível e a tela diz o que falta.
    await expect(
      page.getByText(/faltam 200 caracteres de exemplo/i).last(),
    ).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Perfil guarda uma regra ensinada à IA e deixa apagar", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=perfil");

    await expect(
      page.getByRole("heading", { name: /o que a IA já aprendeu com você/i }),
    ).toBeVisible();

    // Única por execução: desktop e celular rodam contra o mesmo servidor.
    const regra = `Nunca terminar com pergunta ${Date.now()}`;
    await page.getByLabel("Ensinar uma regra").fill(regra);
    await page.getByRole("button", { name: "Ensinar", exact: true }).click();
    await expect(page.getByText(regra)).toBeVisible();

    // Continua lá depois de recarregar: foi gravada, não só desenhada.
    await page.reload();
    await expect(page.getByText(regra)).toBeVisible();

    await page.getByRole("button", { name: `Apagar: ${regra}` }).click();
    await expect(page.getByText(regra)).toHaveCount(0);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Roteiros abre e só libera gerar quando há fonte", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=roteiros");

    await expect(
      page.getByRole("heading", { name: /de onde sai o roteiro/i }),
    ).toBeVisible();
    const gerar = page.getByRole("button", { name: /gerar roteiro/i });
    await expect(gerar).toBeDisabled();

    // Escolher o livro traz as mesas dele; escolher a mesa libera o botão.
    await page.getByLabel("Livro ou temática").selectOption({ index: 1 });
    const mesa = page.getByLabel("Mesa ou capítulo");
    await expect(mesa.locator("option")).not.toHaveCount(1);
    await mesa.selectOption({ index: 1 });
    await expect(gerar).toBeEnabled();

    await expect(page.getByText(/nenhum ainda/i)).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("o pacote da semana abre no calendário e só libera com fonte escolhida", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=calendario");

    await page.getByRole("button", { name: "Montar a semana" }).click();
    const montar = page.getByRole("button", { name: /montar e pôr no calendário/i });
    await expect(montar).toBeDisabled();
    // Os três dias já vêm sugeridos: sobra só escolher a fonte.
    await expect(page.getByLabel(/carrossel/i).first()).not.toHaveValue("");

    await page.getByLabel("Livro ou temática").selectOption({ index: 1 });
    const mesa = page.getByLabel("Mesa ou capítulo");
    await expect(mesa.locator("option")).not.toHaveCount(1);
    await mesa.selectOption({ index: 1 });
    await expect(montar).toBeEnabled();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("o painel é a entrada: ações do dia, números de 90 dias e a constância", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram");

    await expect(
      page.getByRole("heading", { name: /o que fazer hoje/i }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /últimos 90 dias/i })).toBeVisible();
    await expect(page.getByText("Posts publicados")).toBeVisible();
    await expect(page.getByRole("heading", { name: /constância/i })).toBeVisible();
    // O post de demonstração que saiu do normal aparece com o que tinha de diferente.
    await expect(
      page.getByRole("heading", { name: /o que saiu do seu normal/i }),
    ).toBeVisible();
    await expect(page.getByText(/× o seu normal/).first()).toBeVisible();

    // Crescimento: os números que dizem se o perfil chega a gente nova.
    await expect(page.getByRole("heading", { name: "Crescimento" })).toBeVisible();
    await expect(page.getByText("Seguidores novos", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "Envios por post" }),
    ).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Cortes abre pronta para receber o link de uma pregação", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=cortes");

    await expect(page.getByRole("heading", { name: /qual pregação/i })).toBeVisible();
    await expect(page.getByLabel("Link do vídeo")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /pregações analisadas/i }),
    ).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("o piloto abre desligado e não liga sem um WhatsApp para avisar", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=piloto");

    await expect(
      page.getByRole("heading", { name: /como o piloto trabalha/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /o que o piloto preparou/i }),
    ).toBeVisible();

    // Sem telefone não há aviso, e sem aviso não há direito a veto: a tela recusa.
    await page.getByLabel("WhatsApp que recebe o aviso").fill("");
    const ligar = page.getByRole("button", { name: "Ligar o piloto" });
    if (await ligar.count()) {
      await ligar.click();
      await expect(
        page.getByText(/informe o whatsapp que recebe o aviso/i),
      ).toBeVisible();
    }

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Respostas abre desligada e só liga depois de uma palavra", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=respostas");

    await expect(
      page.getByRole("heading", { name: /respostas automáticas a comentários/i }),
    ).toBeVisible();

    // Palavra única por execução: desktop e celular rodam contra o mesmo servidor.
    const palavra = `FUMACA${Date.now().toString().slice(-7)}`;
    await page.getByLabel("Palavra que a pessoa comenta").fill(palavra);
    await page.getByLabel("Mensagem direta").fill("Oi {nome}! Aqui está o link.");
    await page.getByRole("button", { name: "Adicionar palavra" }).click();
    await expect(page.getByRole("heading", { name: palavra })).toBeVisible();

    // Com uma palavra cadastrada, o botão de ligar fica disponível.
    await expect(
      page.getByRole("button", { name: /^(Ligar|Desligar)$/ }),
    ).toBeEnabled();

    // A mesma palavra não entra duas vezes.
    await page.getByLabel("Palavra que a pessoa comenta").fill(palavra.toLowerCase());
    await page.getByLabel("Mensagem direta").fill("outra");
    await page.getByRole("button", { name: "Adicionar palavra" }).click();
    await expect(
      page.getByText(/já existe uma regra para essa palavra/i),
    ).toBeVisible();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Imagens abre com a imagem livre e a capa de Reel", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=imagens");

    await expect(page.getByRole("heading", { name: "Imagem livre" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Capa de Reel" })).toBeVisible();
    // Sem descrição não há o que criar.
    await expect(
      page.getByRole("button", { name: /criar 4 variações/i }),
    ).toBeDisabled();
    await page
      .getByLabel("O que você quer ver")
      .fill("uma mesa com pão e uma Bíblia aberta");
    await expect(
      page.getByRole("button", { name: /criar 4 variações/i }),
    ).toBeEnabled();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("a aba Assistente abre com sugestões de pergunta e o campo de mensagem", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/instagram?aba=assistente");

    await expect(
      page.getByRole("button", { name: /me dê 5 ideias de post/i }),
    ).toBeVisible();
    // Sem texto, não há o que enviar.
    await expect(page.getByRole("button", { name: "Enviar" })).toBeDisabled();
    await page.getByLabel("Sua mensagem").fill("oi");
    await expect(page.getByRole("button", { name: "Enviar" })).toBeEnabled();

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });
});

// Teste de Dons Ministeriais (issue #289): a pessoa responde por um link,
// sem conta; o master acompanha no painel.
test.describe("teste de dons", () => {
  test("o link abre sem cadastro, avisa o que falta e mostra as perguntas", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/dons/demo-aberto");

    await expect(
      page.getByRole("heading", { name: "Teste de Dons Ministeriais" }),
    ).toBeVisible();
    // Sem nome, não começa.
    await page.getByRole("button", { name: "Começar o teste" }).click();
    await expect(page.getByText("Escreva o seu nome para começar.")).toBeVisible();

    await page.getByLabel("Nome completo").fill("Pessoa de Teste");
    await page.getByRole("button", { name: "Começar o teste" }).click();
    await expect(page.getByText("Preocupo-me em dirigir")).toBeVisible();
    await expect(page.getByRole("radiogroup")).toHaveCount(10);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("link inexistente explica o que fazer", async ({ page }) => {
    await page.goto("/dons/link-que-nao-existe");
    await expect(
      page.getByRole("heading", { name: "Link não encontrado" }),
    ).toBeVisible();
  });

  test("o painel lista as pessoas e abre a ficha com o histórico", async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto("/admin/dons");

    await expect(
      page.getByRole("heading", { name: "Dons ministeriais" }),
    ).toBeVisible();
    // Um link público só, pronto para mandar (issue #291).
    await expect(page.getByRole("heading", { name: "Link do teste" })).toBeVisible();
    await expect(page.getByText(/\/dons\/demo-aberto/).first()).toBeVisible();
    await page.getByRole("link", { name: /Maria Exemplo/ }).click();
    await expect(page.getByRole("heading", { name: "Maria Exemplo" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Histórico de testes" }),
    ).toBeVisible();
    // O relatório completo, com o quadro que só o líder vê (issue #294).
    await expect(
      page.getByRole("heading", { name: "Só para você, líder" }).first(),
    ).toBeVisible();

    // Enviar ao pastor da pessoa (issue #298): o link leva o quadro do
    // líder, que o endereço da própria pessoa não mostra.
    // Baixar em PDF direto da ficha (issue #300), nas duas versões.
    await expect(
      page.getByRole("link", { name: "Baixar PDF da pessoa" }).first(),
    ).toHaveAttribute("href", /\/dons\/resultado\/[\w-]+\?pdf=1$/);
    await expect(
      page.getByRole("link", { name: "Baixar PDF do pastor" }).first(),
    ).toHaveAttribute("href", /\/dons\/resultado\/[\w-]+\?p=[\w-]{22}&pdf=1$/);
    await page.getByRole("button", { name: "Enviar para o pastor" }).first().click();
    const verPastor = page.getByRole("link", { name: "Ver como o pastor vê" }).first();
    await expect(verPastor).toBeVisible();
    const href = await verPastor.getAttribute("href");
    expect(href).toMatch(/^\/dons\/resultado\/[\w-]+\?p=[\w-]{22}$/);
    await page.goto(href ?? "");
    await expect(page.getByText(/Versão para o pastor ou líder/)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Só para você, líder" }),
    ).toBeVisible();
    // Assinatura errada: volta a ser a versão da pessoa.
    await page.goto(`${(href ?? "").split("?")[0]}?p=${"x".repeat(22)}`);
    await expect(page.getByText("Só para você, líder")).toHaveCount(0);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("o relatório pessoal mostra inclinação, onde servir e temperamento", async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto("/dons/resultado/demo-resultado-2");

    await expect(
      page.getByRole("heading", { name: /Relatório de Maria Exemplo/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Onde você pode servir" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /Seu temperamento/ })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Seus próximos 90 dias" }),
    ).toBeVisible();
    // Só salvar e guardar; nada de mandar para o WhatsApp (issue #296).
    await expect(page.getByRole("button", { name: "Baixar em PDF" })).toBeVisible();
    await expect(page.getByRole("button", { name: /WhatsApp/ })).toHaveCount(0);
    // O quadro do líder nunca aparece para a pessoa.
    await expect(page.getByText("Só para você, líder")).toHaveCount(0);

    expect(erros, `erros de JS: ${erros.join(" | ")}`).toHaveLength(0);
  });

  test("relatório com chave errada não existe", async ({ page }) => {
    const r = await page.goto("/dons/resultado/chave-que-nao-existe");
    expect(r?.status()).toBe(404);
  });
});
