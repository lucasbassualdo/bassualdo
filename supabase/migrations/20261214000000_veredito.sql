-- "Por que vale": a frase do Lucas que aparece no cartão e no detalhe do produto.
alter table public.produtos add column if not exists veredito text;
alter table public.produtos drop constraint if exists produtos_veredito_tamanho;
alter table public.produtos add constraint produtos_veredito_tamanho check (char_length(veredito) <= 160);
