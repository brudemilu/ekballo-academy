"use client";

import { useState } from "react";

// Botões do relatório público: salvar em PDF e guardar o endereço. O
// endereço é a única forma de a pessoa voltar ao relatório — quem
// responde não tem conta. (Sem "mandar para o WhatsApp": pedido do
// Bruno, issue #296.)

export function DonsRelatorioAcoes() {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Sem permissão de área de transferência: a barra de endereço resolve.
    }
  }

  return (
    <div className="nao-imprimir flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-full bg-laranja-500 px-4 py-2 text-sm font-semibold text-white hover:bg-laranja-600"
      >
        Salvar em PDF
      </button>
      <button
        type="button"
        onClick={copiar}
        className="rounded-full border border-mesa-300 bg-white px-4 py-2 text-sm font-medium text-mesa-800 hover:border-laranja-400"
      >
        {copiado ? "Endereço copiado" : "Copiar o endereço para guardar"}
      </button>
    </div>
  );
}
