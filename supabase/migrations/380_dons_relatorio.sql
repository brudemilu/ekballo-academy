-- =============================================================
-- 380 · Teste de Dons: relatório completo (issue #294)
--
-- 1. A parte opcional "seu jeito e seu momento": 32 frases de
--    temperamento + 6 do termômetro de cansaço, gravadas juntas
--    (a pessoa responde as 38 ou pula todas).
-- 2. O retrato do que apareceu nessa parte (`resultado_perfil`),
--    no mesmo espírito de `resultado_exibido`.
-- 3. Um endereço pessoal para a pessoa rever o próprio relatório
--    (/dons/resultado/<chave>). O link do teste é público e serve a
--    todos; sem isso, quem fecha a aba perde o resultado. A chave é
--    aleatória (122 bits do gen_random_uuid) e as linhas antigas
--    ganham a sua pelo default, para o líder poder mandar o relatório
--    novo a quem já respondeu.
--
-- Nada muda nas políticas: dons_respostas continua sem política de
-- RLS e sem acesso para anon/authenticated (migration 379). Só a chave
-- de serviço lê, e a página pública busca uma linha pela chave exata.
-- =============================================================

alter table public.dons_respostas
  add column if not exists respostas_perfil smallint[],
  add column if not exists resultado_perfil jsonb,
  add column if not exists chave_resultado text not null
    default replace(gen_random_uuid()::text, '-', '');

alter table public.dons_respostas
  drop constraint if exists dons_respostas_perfil_38;
alter table public.dons_respostas
  add constraint dons_respostas_perfil_38
    check (respostas_perfil is null or cardinality(respostas_perfil) = 38);

create unique index if not exists dons_respostas_chave_resultado_idx
  on public.dons_respostas (chave_resultado);

comment on column public.dons_respostas.respostas_perfil is
  'Parte opcional: 32 notas de temperamento seguidas de 6 do termômetro de cansaço (0 a 4). Nulo = a pessoa pulou.';
comment on column public.dons_respostas.resultado_perfil is
  'Retrato do temperamento e do termômetro mostrado à pessoa (lib/dons-perfil.ts).';
comment on column public.dons_respostas.chave_resultado is
  'Chave do endereço pessoal /dons/resultado/<chave>, onde a pessoa revê o relatório.';
