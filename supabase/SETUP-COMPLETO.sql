-- SETUP COMPLETO dos Bassualdo
-- Pode rodar quantas vezes quiser: nada é apagado nem duplicado.
-- Supabase > SQL Editor > New query > colar tudo > Run.
-- Depois, confira no final se o seu e-mail está na tabela admins (troque o e-mail de exemplo).

-- ===== migrations/20261206000000_achadinhos.sql =====
-- Vitrine do Bassualdo
-- Rode este arquivo uma vez no Supabase: SQL Editor > New query > colar > Run.

create extension if not exists pgcrypto;

-- Quem pode cadastrar (e-mails com login no Supabase Auth)
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
-- sem políticas: ninguém lê ou escreve admins pela API, só pelo painel do Supabase

create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- link de afiliado do Mercado Livre: link central e fonte dos dados
  link_ml text not null,
  ml_item_id text,

  titulo text not null,
  descricao text,
  preco numeric(12,2),
  preco_original numeric(12,2),
  fotos text[] not null default '{}',
  avaliacao_media numeric(3,2),
  avaliacao_total integer,
  categoria text,
  tags text[] not null default '{}',

  -- dia: some no fim do dia | semana: some em 7 dias | achadinho: fica até ser desativado
  tipo text not null default 'achadinho' check (tipo in ('dia', 'semana', 'achadinho')),
  expira_em timestamptz,

  -- outros canais (opcionais)
  link_amazon text,
  link_shopee text,
  link_tiktok text,

  ativo boolean not null default true,       -- o Lucas pode pausar
  disponivel boolean not null default true,  -- falso quando o anúncio sai do ar no Mercado Livre
  preco_atualizado_em timestamptz not null default now()
);

create index if not exists produtos_vitrine_idx on public.produtos (ativo, disponivel, expira_em);
create unique index if not exists produtos_ml_item_idx on public.produtos (ml_item_id) where ml_item_id is not null;

create or replace function public.eh_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where email = auth.jwt() ->> 'email');
$$;

alter table public.produtos enable row level security;

drop policy if exists "vitrine publica" on public.produtos;
create policy "vitrine publica" on public.produtos
  for select
  using (ativo and disponivel and (expira_em is null or expira_em > now()));

drop policy if exists "admin le tudo" on public.produtos;
create policy "admin le tudo" on public.produtos
  for select to authenticated
  using (public.eh_admin());

drop policy if exists "admin escreve" on public.produtos;
create policy "admin escreve" on public.produtos
  for all to authenticated
  using (public.eh_admin())
  with check (public.eh_admin());

-- Projetos novos do Supabase não liberam tabelas novas para a API automaticamente.
-- As permissões abaixo só abrem a porta: quem decide o que cada um vê e altera são as políticas (RLS) acima.
grant select on public.produtos to anon, authenticated;
grant insert, update, delete on public.produtos to authenticated;
grant select, insert, update, delete on public.produtos to service_role;
grant execute on function public.eh_admin() to authenticated, service_role;

-- ===== migrations/20261207000000_fotos.sql =====
-- Espaço para as fotos e prints que o Lucas anexa no painel.
-- Leitura pública (a vitrine mostra as fotos); envio e exclusão só para admins.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "admin envia fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and public.eh_admin());

drop policy if exists "admin apaga fotos" on storage.objects;
create policy "admin apaga fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and public.eh_admin());

-- ===== migrations/20261208000000_categorias.sql =====
-- Categorias editáveis pelo Lucas no painel + ajuste nas permissões de fotos.
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  imagem text,
  ordem integer not null default 0,
  ativa boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists categorias_nome_idx on public.categorias (lower(nome));

alter table public.categorias enable row level security;

drop policy if exists "categorias publicas" on public.categorias;
create policy "categorias publicas" on public.categorias for select using (true);

drop policy if exists "admin edita categorias" on public.categorias;
create policy "admin edita categorias" on public.categorias
  for all to authenticated
  using (public.eh_admin())
  with check (public.eh_admin());

grant select on public.categorias to anon, authenticated;
grant insert, update, delete on public.categorias to authenticated;
grant select, insert, update, delete on public.categorias to service_role;

-- Lista inicial (só entra se a tabela estiver vazia)
insert into public.categorias (nome, imagem, ordem)
select * from (values
    ('Camisetas', 'img/cat-roupas.webp', 10),
  ('Camisas & Polos', 'img/cat-polos.webp', 20),
  ('Calças & Bermudas', 'img/cat-calcas.webp', 30),
  ('Moletons & Jaquetas', 'img/cat-jaquetas.webp', 40),
  ('Cuecas & Meias', 'img/cat-meias.webp', 50),
  ('Tênis', 'img/cat-calcados.webp', 60),
  ('Sapatos & Botas', 'img/cat-sapatos.webp', 70),
  ('Chinelos & Sandálias', 'img/cat-chinelos.webp', 80),
  ('Relógios', 'img/cat-acessorios.webp', 90),
  ('Carteiras & Cintos', 'img/cat-carteiras.webp', 100),
  ('Óculos', 'img/cat-oculos.webp', 110),
  ('Mochilas & Malas', 'img/cat-mochilas.webp', 120),
  ('Barba', 'img/cat-barba.webp', 130),
  ('Cabelo', 'img/cat-cabelo.webp', 140),
  ('Perfumes', 'img/cat-cuidados.webp', 150),
  ('Skincare', 'img/cat-skincare.webp', 160),
  ('Fones & Som', 'img/cat-fones.webp', 170),
  ('Setup & Escritório', 'img/cat-tech.webp', 180),
  ('Smartwatch', 'img/cat-smartwatch.webp', 190),
  ('Games', 'img/cat-games.webp', 200),
  ('Ferramentas', 'img/cat-ferramentas.webp', 210),
  ('Reforma & Manutenção', 'img/cat-reforma.webp', 220),
  ('Jardim & Área externa', 'img/cat-jardim.webp', 230),
  ('Churrasco', 'img/cat-churrasco.webp', 240),
  ('Organização & Garagem', 'img/cat-garagem.webp', 250)
) as v(nome, imagem, ordem)
where not exists (select 1 from public.categorias);

-- O envio de fotos também precisa poder "ler" o arquivo recém-criado (insert ... returning).
drop policy if exists "admin le fotos" on storage.objects;
create policy "admin le fotos" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and public.eh_admin());

drop policy if exists "admin atualiza fotos" on storage.objects;
create policy "admin atualiza fotos" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos' and public.eh_admin());

-- ===== migrations/20261209000000_lojas.sql =====
-- Anúncio pode começar por qualquer loja (Mercado Livre, Amazon, Shopee ou TikTok Shop):
-- o link do Mercado Livre deixa de ser obrigatório, mas todo anúncio precisa de pelo menos um link de compra.
alter table public.produtos alter column link_ml drop not null;

alter table public.produtos drop constraint if exists produtos_um_link;
alter table public.produtos add constraint produtos_um_link
  check (coalesce(link_ml, link_amazon, link_shopee, link_tiktok) is not null);

-- ===== migrations/20261210000000_fila.sql =====
-- Fila de produtos enviados pelo botão "Mandar pro Lucas" (bookmarklet), esperando o Lucas aprovar.
-- Só a admin vê e mexe.
create table if not exists public.fila (
  id uuid primary key default gen_random_uuid(),
  dados jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.fila enable row level security;

drop policy if exists "admin cuida da fila" on public.fila;
create policy "admin cuida da fila" on public.fila
  for all to authenticated
  using (public.eh_admin())
  with check (public.eh_admin());

grant select, insert, update, delete on public.fila to authenticated;
grant select, insert, update, delete on public.fila to service_role;

-- Ajustes do painel (ex.: códigos de afiliado do Lucas para gerar o link de afiliado sozinho). Só a admin.
create table if not exists public.ajustes (
  chave text primary key,
  valor jsonb not null,
  atualizado_em timestamptz not null default now()
);
alter table public.ajustes enable row level security;
drop policy if exists "admin cuida dos ajustes" on public.ajustes;
create policy "admin cuida dos ajustes" on public.ajustes
  for all to authenticated
  using (public.eh_admin())
  with check (public.eh_admin());
grant select, insert, update, delete on public.ajustes to authenticated;
grant select, insert, update, delete on public.ajustes to service_role;

-- ===== conferência =====
-- 1) Seu e-mail de login precisa estar aqui para publicar. Descomente, troque e rode:
-- insert into public.admins (email) values ('seu-email@exemplo.com') on conflict do nothing;
-- 2) Veja quem é admin hoje:
select email as admins_cadastrados from public.admins;

-- ===== migrations/20261212000000_metricas.sql =====
-- Métricas da vitrine (Dash do painel): visitas, produtos abertos e cliques nos botões das lojas.
-- Não guarda nada pessoal: só um código aleatório por navegador (para contar pessoas únicas),
-- a origem da visita (Instagram, WhatsApp…) e qual produto/loja foi clicado.
-- Rode uma vez no Supabase: SQL Editor > New query > colar > Run. Pode rodar de novo sem problema.

create table if not exists public.eventos (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  tipo text not null check (tipo in ('visita', 'produto', 'clique')),  -- visita = página aberta; produto = abriu o detalhe; clique = foi para a loja
  visitante text not null check (char_length(visitante) between 8 and 40),
  produto_id uuid,
  loja text check (loja in ('ml', 'amazon', 'shopee', 'tiktok')),
  origem text check (char_length(origem) <= 40),
  pagina text check (char_length(pagina) <= 160)
);

create index if not exists eventos_criado_idx on public.eventos (criado_em);

alter table public.eventos enable row level security;

-- Qualquer visitante registra um evento (só inserir, sempre com a hora do servidor)
drop policy if exists "vitrine registra eventos" on public.eventos;
create policy "vitrine registra eventos" on public.eventos
  for insert to anon, authenticated
  with check (criado_em > now() - interval '1 minute' and criado_em < now() + interval '1 minute');

-- Só a admin lê ou apaga
drop policy if exists "admin le eventos" on public.eventos;
create policy "admin le eventos" on public.eventos
  for select to authenticated using (public.eh_admin());
drop policy if exists "admin apaga eventos" on public.eventos;
create policy "admin apaga eventos" on public.eventos
  for delete to authenticated using (public.eh_admin());

grant insert on public.eventos to anon, authenticated;
grant select, delete on public.eventos to authenticated;
grant all on public.eventos to service_role;

-- Relatório do Dash: resumo de hoje / semana / mês e detalhes dos últimos N dias (horário de Brasília)
create or replace function public.painel_dash(dias int default 30)
returns json
language plpgsql stable security definer
set search_path = public
as $$
declare
  tz constant text := 'America/Sao_Paulo';
  hoje date := (now() at time zone tz)::date;
  ini_semana date := date_trunc('week', (now() at time zone tz))::date;  -- segunda-feira
  ini_mes date := date_trunc('month', (now() at time zone tz))::date;
  desde date := hoje - (greatest(1, least(coalesce(dias, 30), 366)) - 1);
  inicio date := least(desde, ini_semana, ini_mes, hoje - 1);
  resultado json;
begin
  if not public.eh_admin() then
    raise exception 'sem permissão' using errcode = '42501';
  end if;

  with ev as (
    select e.*, (e.criado_em at time zone tz)::date as dia
    from public.eventos e
    where e.criado_em >= (inicio::timestamp at time zone tz)
  ),
  periodos(nome, ini, fim) as (
    values ('hoje', hoje, hoje), ('ontem', hoje - 1, hoje - 1), ('semana', ini_semana, hoje),
           ('mes', ini_mes, hoje), ('periodo', desde, hoje)
  )
  select json_build_object(
    'hoje', hoje,
    'desde', desde,
    'resumo', (
      select json_object_agg(p.nome, json_build_object(
        'visitantes', (select count(distinct visitante) from ev where tipo = 'visita' and dia between p.ini and p.fim),
        'acessos',    (select count(*) from ev where tipo = 'visita'  and dia between p.ini and p.fim),
        'vistos',     (select count(*) from ev where tipo = 'produto' and dia between p.ini and p.fim),
        'cliques',    (select count(*) from ev where tipo = 'clique'  and dia between p.ini and p.fim)
      ))
      from periodos p
    ),
    'diario', (
      select json_agg(json_build_object(
        'dia', d.dia,
        'visitantes', coalesce(x.visitantes, 0), 'acessos', coalesce(x.acessos, 0),
        'vistos', coalesce(x.vistos, 0), 'cliques', coalesce(x.cliques, 0)
      ) order by d.dia)
      from (select generate_series(desde, hoje, interval '1 day')::date as dia) d
      left join (
        select dia,
          count(distinct visitante) filter (where tipo = 'visita') as visitantes,
          count(*) filter (where tipo = 'visita')  as acessos,
          count(*) filter (where tipo = 'produto') as vistos,
          count(*) filter (where tipo = 'clique')  as cliques
        from ev group by dia
      ) x using (dia)
    ),
    'produtos', (
      select coalesce(json_agg(t), '[]') from (
        select ev.produto_id as id, coalesce(pr.titulo, '(produto removido)') as titulo,
          count(*) filter (where ev.tipo = 'clique')  as cliques,
          count(*) filter (where ev.tipo = 'produto') as vistos
        from ev left join public.produtos pr on pr.id = ev.produto_id
        where ev.dia >= desde and ev.produto_id is not null
        group by ev.produto_id, pr.titulo
        order by cliques desc, vistos desc
        limit 10
      ) t
    ),
    'lojas', (
      select coalesce(json_agg(t), '[]') from (
        select loja, count(*) as cliques from ev
        where tipo = 'clique' and dia >= desde and loja is not null
        group by loja order by cliques desc
      ) t
    ),
    'origens', (
      select coalesce(json_agg(t), '[]') from (
        select coalesce(nullif(origem, ''), 'Direto') as origem, count(distinct visitante) as visitantes from ev
        where tipo = 'visita' and dia >= desde
        group by 1 order by visitantes desc limit 8
      ) t
    )
  ) into resultado;

  return resultado;
end;
$$;

revoke all on function public.painel_dash(int) from public, anon;
grant execute on function public.painel_dash(int) to authenticated;

-- ===== migrations/20261214000000_veredito.sql =====
-- "Por que vale": a frase do Lucas que aparece no cartão e no detalhe do produto.
alter table public.produtos add column if not exists veredito text;
alter table public.produtos drop constraint if exists produtos_veredito_tamanho;
alter table public.produtos add constraint produtos_veredito_tamanho check (char_length(veredito) <= 160);
