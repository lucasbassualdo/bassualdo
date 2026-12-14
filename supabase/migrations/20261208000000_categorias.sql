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
