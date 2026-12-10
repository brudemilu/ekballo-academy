import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DonsRelatorio } from "@/components/DonsRelatorio";
import { DonsRelatorioAcoes } from "@/components/DonsRelatorioAcoes";
import { Logo } from "@/components/Logo";
import { getRelatorioPorChave } from "@/lib/dons-db";

// Relatório pessoal do Teste de Dons (issue #294). Quem responde pelo
// link público não tem conta: este endereço, com uma chave aleatória
// de 122 bits, é como a pessoa volta ao próprio relatório. Mostra uma
// resposta só, a da chave — nunca lista ninguém.

export const metadata: Metadata = {
  title: "Seu relatório de dons ministeriais · Ekballo",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function RelatorioDonsPage({
  params,
}: {
  params: Promise<{ chave: string }>;
}) {
  const { chave } = await params;
  const rel = await getRelatorioPorChave(chave);
  if (!rel) notFound();

  const data = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(rel.respondidoEm));

  return (
    <main className="min-h-screen bg-bege-50" lang="pt-BR">
      <header className="nao-imprimir border-b border-mesa-200">
        <nav className="mx-auto flex max-w-3xl items-center px-4 py-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
        </nav>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-laranja-600">
          Teste de Dons Ministeriais · Efésios 4.11
        </p>
        <h1 className="mb-2 font-serif text-3xl font-semibold leading-tight text-mesa-900 sm:text-4xl">
          Relatório de {rel.nome}
        </h1>
        <p className="mb-5 text-sm text-mesa-600">Teste respondido em {data}.</p>
        <DonsRelatorioAcoes />
        <p className="nao-imprimir mt-3 text-sm text-mesa-600">
          Guarde este endereço: é por ele que você volta a este relatório.
        </p>
        <div className="mt-10">
          <DonsRelatorio resultado={rel.resultado} perfil={rel.perfil} />
        </div>
      </div>
    </main>
  );
}
