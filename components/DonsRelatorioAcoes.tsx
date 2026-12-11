"use client";

import { useEffect, useState } from "react";

// Botões do relatório público: baixar em PDF e guardar o endereço. O
// endereço é a única forma de a pessoa voltar ao relatório — quem
// responde não tem conta. (Sem "mandar para o WhatsApp": pedido do
// Bruno, issue #296.)
//
// `?pdf=1` no endereço (issue #300) abre a janela de "Baixar em PDF"
// sozinha: é o caminho dos botões de PDF da ficha do master.

export function DonsRelatorioAcoes({
  baixarAoAbrir = false,
}: {
  baixarAoAbrir?: boolean;
}) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!baixarAoAbrir) return;
    // Espera as fontes, senão o PDF sai com a letra de reserva.
    let cancelado = false;
    document.fonts.ready.then(() => {
      if (!cancelado) setTimeout(() => window.print(), 300);
    });
    return () => {
      cancelado = true;
    };
  }, [baixarAoAbrir]);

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
        Baixar em PDF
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
