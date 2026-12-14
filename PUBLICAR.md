# Colocar o Bassualdo no ar (roteiro para a extensão do Claude no Chrome)

Cole um bloco por vez na extensão, com você logado no GitHub e no Supabase.
Chaves secretas (senha do banco, senha do login, chave da Anthropic, service_role) você digita ou cola **direto nos sites**, nunca no chat.

## Bloco 1: GitHub (site público + GitHub Pages)

```
No GitHub, abra https://github.com/lucasbassualdo/bassualdo/settings.
1. Em "Danger Zone", clique em "Change repository visibility" e mude para Public. Confirme o que o GitHub pedir (eu mesmo digito a confirmação se ele pedir senha ou código).
2. Abra https://github.com/lucasbassualdo/bassualdo/settings/pages.
   Em "Build and deployment": Source = "Deploy from a branch", Branch = "main", pasta = "/ (root)". Salve.
3. Espere 1 a 2 minutos, recarregue a página e me diga o endereço que aparecer em "Your site is live at" (deve ser https://lucasbassualdo.github.io/bassualdo/).
Não mexa em nenhuma outra configuração.
```

## Bloco 2: Supabase (projeto + banco)

```
1. Em https://supabase.com/dashboard, crie um projeto novo:
   nome "bassualdo", região "South America (São Paulo)".
   Na senha do banco, clique em "Generate a password" e NÃO me mostre a senha; eu salvo ela no meu gerenciador de senhas antes de continuar.
2. Quando o projeto terminar de criar, abra o SQL Editor > New query.
   Abra https://raw.githubusercontent.com/lucasbassualdo/bassualdo/main/supabase/SETUP-COMPLETO.sql, copie o texto inteiro, cole na query e clique em Run. Me diga se deu "Success" ou o erro exato.
3. Numa nova query, rode (eu troco SEU-EMAIL pelo meu e-mail antes):
   insert into public.admins (email) values ('SEU-EMAIL') on conflict do nothing;
4. Em Authentication > Sign In / Providers, desligue "Allow new users to sign up" e salve.
5. Em Authentication > Users > Add user > Create new user: preencha o e-mail SEU-EMAIL, marque "Auto Confirm User" e PARE no campo de senha: eu mesmo digito a senha e clico em criar.
6. Em Project Settings > API (ou "Data API"), me diga só a "Project URL" e a "anon public" key. NUNCA copie a service_role.
```

## Bloco 3: GitHub (ligar o site ao Supabase)

```
Abra https://github.com/lucasbassualdo/bassualdo/edit/main/config.js.
Troque as duas linhas vazias por:
export const SUPABASE_URL = "<Project URL do bloco 2>";
export const SUPABASE_ANON_KEY = "<anon public key do bloco 2>";
Commit direto na main com a mensagem "Conecta o site ao Supabase".
```

## Bloco 4: Supabase (funções do painel: chat que monta o anúncio)

```
No projeto "bassualdo" do Supabase, vá em Edge Functions > Deploy a new function > Via Editor. Crie 3 funções, uma de cada vez, com estes nomes exatos e o conteúdo inteiro do link correspondente (apague o código de exemplo antes de colar):
- assistente: https://raw.githubusercontent.com/lucasbassualdo/bassualdo/main/supabase/colar-no-painel/assistente.ts
- ml-importar: https://raw.githubusercontent.com/lucasbassualdo/bassualdo/main/supabase/colar-no-painel/ml-importar.ts
- ml-atualizar-precos: https://raw.githubusercontent.com/lucasbassualdo/bassualdo/main/supabase/colar-no-painel/ml-atualizar-precos.ts
Clique em Deploy em cada uma e me diga se alguma deu erro.
Depois abra Edge Functions > Secrets e PARE: eu mesmo adiciono o secret ANTHROPIC_API_KEY.
```

Você mesmo (sem a extensão): crie uma chave em console.anthropic.com > API Keys e cole em Edge Functions > Secrets com o nome `ANTHROPIC_API_KEY`.

## Bloco 5: Supabase (atualização automática de preços, 4x por dia)

```
No SQL Editor do projeto "bassualdo", rode isto trocando PROJETO pelo código do projeto (o pedaço antes de .supabase.co na Project URL) e ANON pela anon public key:
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('atualizar-precos', '17 */6 * * *', $$
  select net.http_post(
    url := 'https://PROJETO.supabase.co/functions/v1/ml-atualizar-precos',
    headers := jsonb_build_object('Authorization', 'Bearer ANON')
  );
$$);
```

## Bloco 6: Teste final (painel, dash e botão "Mandar pro Lucas")

```
1. Abra https://lucasbassualdo.github.io/bassualdo/ e confirme que a faixa "Modo demonstração" sumiu.
2. Abra https://lucasbassualdo.github.io/bassualdo/acesso/painel/ e PARE na tela de login: eu mesmo entro com meu e-mail e senha.
3. Depois que eu entrar, confira se aparecem: o chat, a lista de produtos com "editar", a fila e o link do dash (acesso/painel/dash/).
```

Botão **✦ Mandar pro Lucas**: no painel, toque em "botão Mandar pro Lucas" e siga o passo a passo da tela (iPhone/Safari, Android/Chrome ou computador). Instale **depois** que o endereço final estiver no ar: o favorito aponta para o painel onde ele foi criado. Se o domínio mudar, instale de novo.

## Quando tiver domínio
Me diga qual é. Eu crio o arquivo `CNAME` e te passo os registros de DNS. Depois, reinstale o botão "Mandar pro Lucas".
