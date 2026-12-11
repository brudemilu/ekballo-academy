import type { ReactNode } from "react";
import { DonsResultado } from "@/components/DonsResultado";
import {
  type Dom,
  destaquesDoResultado,
  nomeDom,
  type Pontuacao,
  pontosDoResultado,
  type ResultadoDons,
} from "@/lib/dons";
import {
  intensidade,
  nomeTemperamento,
  type ResultadoPerfil,
  TEMPERAMENTOS,
  type Temperamento,
} from "@/lib/dons-perfil";
import {
  ABERTURA,
  AVISO_DESANIMO,
  AVISO_TEMPERAMENTO,
  CONFIRMACAO,
  CRUZAMENTO,
  donsQueComplementam,
  nomeInclinacao,
  TEXTO_DOM,
  TEXTO_MOMENTO,
  TEXTO_TEMPERAMENTO,
  textoCombinacao,
} from "@/lib/dons-relatorio";

// Relatório completo do Teste de Dons (issue #294). Serve aos dois lados:
// a pessoa lê isto no endereço pessoal dela, e o master vê o mesmo na
// ficha, com um quadro a mais só para ele (`paraLider`).
//
// Os textos saem de lib/dons-relatorio.ts a partir dos NÚMEROS gravados,
// então testes antigos ganham o relatório novo sem ninguém refazer nada.
// Sem "use client" e sem estado: roda dentro de componente de servidor.

const PROSA = "text-justify hyphens-auto leading-relaxed text-mesa-700";

function juntar(nomes: string[]): string {
  return new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" }).format(
    nomes,
  );
}

function Secao({
  numero,
  titulo,
  children,
}: {
  numero: number;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <section className="break-inside-avoid-page border-t border-mesa-200 pt-6">
      <h2 className="mb-3 flex items-baseline gap-3 font-serif text-xl font-semibold text-mesa-900">
        <span className="font-sans text-sm font-semibold tabular-nums text-laranja-600">
          {numero}
        </span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Quadro({
  titulo,
  tom,
  children,
}: {
  titulo: string;
  tom: "bom" | "cuidado" | "neutro";
  children: ReactNode;
}) {
  const borda =
    tom === "bom"
      ? "border-acerto-500"
      : tom === "cuidado"
        ? "border-laranja-500"
        : "border-mesa-300";
  return (
    <div className={`border-l-[3px] pl-4 ${borda}`}>
      <h3 className="mb-1 text-sm font-semibold text-mesa-900">{titulo}</h3>
      <div className={PROSA}>{children}</div>
    </div>
  );
}

const ROTULO_INTENSIDADE = { forte: "forte", presente: "presente", pouco: "pouco" };

function BarrasTemperamento({ perfil }: { perfil: ResultadoPerfil }) {
  const { pontos, maximo } = perfil.temperamento;
  const ordem = [...TEMPERAMENTOS].sort((a, b) => pontos[b.chave] - pontos[a.chave]);
  return (
    <ul className="space-y-2.5" aria-label="Temperamento">
      {ordem.map((t) => (
        <li
          key={t.chave}
          className="grid grid-cols-[7.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm"
        >
          <span className="font-medium text-mesa-900">{t.nome}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-bege-100">
            <span
              className="block h-full rounded-full bg-acerto-500"
              style={{ width: `${Math.round((pontos[t.chave] / maximo) * 100)}%` }}
            />
          </span>
          <span className="text-right text-mesa-600">
            {ROTULO_INTENSIDADE[intensidade(pontos[t.chave])]}
          </span>
        </li>
      ))}
    </ul>
  );
}

function tituloTemperamento(perfil: ResultadoPerfil): string {
  const { principais, secundario, equilibrado } = perfil.temperamento;
  if (equilibrado) return "Perfil equilibrado";
  if (principais.length > 1) return juntar(principais.map(nomeTemperamento));
  return secundario
    ? `${nomeTemperamento(principais[0])}, com traços de ${nomeTemperamento(secundario).toLowerCase()}`
    : nomeTemperamento(principais[0]);
}

export function DonsRelatorio({
  resultado,
  perfil,
  anterior = null,
  paraLider = false,
}: {
  resultado: ResultadoDons;
  perfil: ResultadoPerfil | null;
  /** Pontuação do teste anterior, para mostrar a evolução. */
  anterior?: Pontuacao | null;
  /** Ficha do master: mostra o quadro de acompanhamento. */
  paraLider?: boolean;
}) {
  const { primarios, secundarios } = destaquesDoResultado(resultado);
  const principal: Dom = primarios[0];
  const par: [Dom, Dom] | null =
    primarios.length > 1
      ? [primarios[0], primarios[1]]
      : secundarios[0]
        ? [principal, secundarios[0]]
        : null;
  const combinacao = par ? textoCombinacao(par[0], par[1]) : null;
  const complementam = donsQueComplementam(pontosDoResultado(resultado)).filter(
    (d) => !primarios.includes(d),
  );
  const tPrincipal: Temperamento | null =
    perfil && !perfil.temperamento.equilibrado
      ? perfil.temperamento.principais[0]
      : null;
  const texto = TEXTO_DOM[principal];
  let n = 0;

  return (
    <div className="space-y-8">
      <p className={PROSA}>{ABERTURA}</p>

      <DonsResultado resultado={resultado} anterior={anterior} />

      {primarios.map((d) => {
        const t = TEXTO_DOM[d];
        return (
          <Secao
            key={d}
            numero={++n}
            titulo={`Inclinação ${t.inclinacao.toLowerCase()}: quem você é`}
          >
            <p className={`mb-4 ${PROSA}`}>
              <strong className="text-mesa-900">{nomeDom(d)}</strong> {t.essencia}{" "}
              {t.quemVoce}
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
              <Quadro titulo="Quando está saudável" tom="bom">
                {t.saudavel}
              </Quadro>
              <Quadro titulo="Cuidado: quando adoece" tom="cuidado">
                {t.cuidado}
              </Quadro>
            </div>
            <div className="mt-5">
              <Quadro titulo="Você precisa dos outros" tom="neutro">
                {t.precisa}
              </Quadro>
            </div>
          </Secao>
        );
      })}

      {combinacao && par && (
        <Secao
          numero={++n}
          titulo={`${nomeDom(par[0])} com ${nomeDom(par[1])}: a sua combinação`}
        >
          <p className={PROSA}>{combinacao}</p>
        </Secao>
      )}

      {complementam.length > 0 && (
        <Secao numero={++n} titulo="Quem você precisa ter por perto">
          <p className={PROSA}>
            Suas pontuações mais baixas foram em{" "}
            <strong className="text-mesa-900">
              {juntar(complementam.map(nomeDom))}
            </strong>
            . Isso não é um defeito a corrigir: são as pessoas que completam você.{" "}
            {complementam
              .map(
                (d) =>
                  `Quem tem inclinação ${nomeInclinacao(d).toLowerCase()} ${TEXTO_DOM[d].essencia}`,
              )
              .join(" ")}{" "}
            Pontuar baixo também não tira de ninguém o que é de todo cristão: todos
            somos chamados a testemunhar, a cuidar uns dos outros e a ensinar o que
            aprendemos.
          </p>
        </Secao>
      )}

      <Secao numero={++n} titulo="Onde você pode servir">
        <p className={`mb-3 ${PROSA}`}>
          Áreas em que a sua inclinação costuma dar fruto numa igreja local. Os nomes
          mudam de igreja para igreja; converse com sua liderança sobre o que existe aí.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {[...new Set(primarios.flatMap((d) => TEXTO_DOM[d].ondeServir))].map((a) => (
            <li
              key={a}
              className="rounded-xl border border-mesa-200 bg-white px-3 py-2 text-sm text-mesa-800"
            >
              {a}
            </li>
          ))}
        </ul>
      </Secao>

      {perfil && (
        <Secao numero={++n} titulo={`Seu temperamento: ${tituloTemperamento(perfil)}`}>
          <BarrasTemperamento perfil={perfil} />
          {perfil.temperamento.equilibrado ? (
            <p className={`mt-4 ${PROSA}`}>
              Nenhum temperamento se destacou nas suas respostas. Isso é bom: pessoas
              com perfil equilibrado raramente vão aos extremos e conseguem se adaptar a
              ambientes e equipes diferentes. Leia os pontos de atenção do temperamento
              que ficou um pouco mais alto, mas sem se prender a um rótulo.
            </p>
          ) : (
            perfil.temperamento.principais.map((t) => {
              const tt = TEXTO_TEMPERAMENTO[t];
              return (
                <div key={t} className="mt-5 space-y-4">
                  <p className={PROSA}>
                    <strong className="text-mesa-900">{nomeTemperamento(t)}.</strong>{" "}
                    {tt.resumo}
                  </p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Quadro titulo="Suas forças" tom="bom">
                      {tt.forcas}
                    </Quadro>
                    <Quadro titulo="Pontos de atenção" tom="cuidado">
                      {tt.atencao}
                    </Quadro>
                  </div>
                  <p className={PROSA}>
                    {tt.exemplo} Os frutos do Espírito que mais equilibram esse jeito
                    são <strong className="text-mesa-900">{tt.frutos}</strong>: peça a
                    Deus por eles neste mês.
                  </p>
                </div>
              );
            })
          )}
          {perfil.temperamento.secundario && (
            <p className={`mt-4 ${PROSA}`}>
              Seu lado {nomeTemperamento(perfil.temperamento.secundario).toLowerCase()}{" "}
              também aparece:{" "}
              {TEXTO_TEMPERAMENTO[perfil.temperamento.secundario].forcas
                .charAt(0)
                .toLowerCase()}
              {TEXTO_TEMPERAMENTO[perfil.temperamento.secundario].forcas.slice(1)}
            </p>
          )}
          <p className="mt-5 rounded-xl border border-dashed border-mesa-300 bg-bege-50 px-4 py-3 text-sm leading-relaxed text-mesa-600">
            {AVISO_TEMPERAMENTO}
          </p>
        </Secao>
      )}

      {tPrincipal && (
        <Secao numero={++n} titulo="Seu dom com o seu jeito">
          <p className={PROSA}>
            Sua inclinação mais forte é {nomeInclinacao(principal).toLowerCase()} e seu
            jeito é {nomeTemperamento(tPrincipal).toLowerCase()}. Com esse jeito, você
            tende a exercer esse dom com uma força especial:{" "}
            <strong className="text-mesa-900">
              {CRUZAMENTO[principal][tPrincipal].forca}
            </strong>
            . O cuidado é {CRUZAMENTO[principal][tPrincipal].cuidado}. Nenhum
            temperamento impede um dom: Deus não apaga o seu jeito, Ele o transforma e o
            põe a serviço.
          </p>
        </Secao>
      )}

      {perfil && (
        <Secao
          numero={++n}
          titulo={`Seu momento: ${TEXTO_MOMENTO[perfil.momento.faixa].titulo.toLowerCase()}`}
        >
          <p className={PROSA}>{TEXTO_MOMENTO[perfil.momento.faixa].texto}</p>
          {perfil.alertas.includes("desanimo") && (
            <p className="mt-4 rounded-xl bg-laranja-50 px-4 py-3 text-sm leading-relaxed text-mesa-800">
              {AVISO_DESANIMO}
            </p>
          )}
        </Secao>
      )}

      <Secao numero={++n} titulo="Seus próximos 90 dias">
        <ul className="space-y-3">
          {texto.passos.map((p) => (
            <li
              key={p.quando}
              className="grid gap-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4"
            >
              <span className="text-sm font-semibold text-laranja-700">{p.quando}</span>
              <span className={PROSA}>{p.texto}</span>
            </li>
          ))}
        </ul>
      </Secao>

      <Secao numero={++n} titulo="Para conversar com seu pastor ou líder">
        <ul className="list-disc space-y-1.5 pl-5 text-mesa-700">
          {texto.perguntas.map((q) => (
            <li key={q}>{q}</li>
          ))}
          <li>
            Estou cobrando dos outros o meu dom, ou me sentindo culpado pelo dom de
            alguém?
          </li>
        </ul>
        <p className={`mt-4 ${PROSA}`}>{CONFIRMACAO}</p>
      </Secao>

      {paraLider && (
        <section className="break-inside-avoid-page rounded-2xl border border-laranja-300 bg-laranja-50 p-5">
          <h2 className="mb-2 font-serif text-lg font-semibold text-mesa-900">
            Só para você, líder
          </h2>
          {!perfil ? (
            <p className="text-sm text-mesa-700">
              Este teste é de antes da parte de temperamento e momento. Para completar,
              a pessoa pode responder de novo pelo link público.
            </p>
          ) : (
            <div className="space-y-3 text-sm leading-relaxed text-mesa-800">
              {perfil.alertas.includes("esgotamento") && (
                <p>
                  <strong>⚠ Sinais fortes de esgotamento</strong> (
                  {perfil.momento.pontos} de {perfil.momento.maximo} no termômetro de
                  cansaço). Vale procurar esta pessoa logo.
                </p>
              )}
              {perfil.alertas.includes("desanimo") && (
                <p>
                  <strong>⚠ Marcou “sempre” em dias de desânimo e isolamento.</strong> A
                  pessoa recebeu a orientação de procurar o pastor e um profissional de
                  saúde.
                </p>
              )}
              {(perfil.temperamento.equilibrado
                ? []
                : perfil.temperamento.principais
              ).map((t) => (
                <p key={t}>
                  <strong>
                    Como acompanhar alguém {nomeTemperamento(t).toLowerCase()}:
                  </strong>{" "}
                  {TEXTO_TEMPERAMENTO[t].comoAcompanhar}
                </p>
              ))}
              <p className="text-xs text-mesa-600">
                O temperamento é para ajudar a acompanhar, não para escolher ou barrar
                ninguém, e não deve ser comentado com outras pessoas.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
