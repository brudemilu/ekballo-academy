"use client";

import { useState } from "react";

// Botões do relatório público (issue #294): guardar em PDF, mandar o
// endereço para o próprio WhatsApp e copiar. O endereço é a única forma
// de a pessoa voltar ao relatório — quem responde não tem conta.

export function DonsRelatorioAcoes() {
  const [copiado, setCopiado] = useState(false);

  function endereco(): string {
    return window.location.href.split("#")[0];
  }

  function whatsapp() {
    const texto = `Meu relatório do Teste de Dons Ministeriais: ${endereco()}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(texto)}`,
      "_blank",
      "noopener",
    );
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(endereco());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Sem permissão de área de transferência: a barra de endereço resolve.
    }
  }

  const botao =
    "rounded-full border border-mesa-300 bg-white px-4 py-2 text-sm font-medium text-mesa-800 hover:border-laranja-400";

  return (
    <div className="nao-imprimir flex flex-wrap gap-2">
      <button
        type="button"
        onClick={whatsapp}
        className="rounded-full bg-laranja-500 px-4 py-2 text-sm font-semibold text-white hover:bg-laranja-600"
      >
        Mandar para o meu WhatsApp
      </button>
      <button type="button" onClick={() => window.print()} className={botao}>
        Salvar em PDF
      </button>
      <button type="button" onClick={copiar} className={botao}>
        {copiado ? "Endereço copiado" : "Copiar endereço"}
      </button>
    </div>
  );
}
