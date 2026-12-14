# Bassualdo (site)

Vitrine masculina de afiliado do Lucas Bassualdo: ajuda o homem a se reposicionar visualmente gastando pouco, com peça boa e barata escolhida de homem pra homem e o motivo de cada escolha.
Feita a partir da base da Genally (mesmo painel, coletor, métricas e assistente), com marca, categorias e textos próprios.

- `index.html` (raiz): vitrine pública. Banners, especial sazonal, categorias, promo do dia (com contagem), promo da semana, "vale a pena", maiores descontos e busca com filtros. A URL guarda o filtro: `?cat=Tênis`, `?grupo=casa`, `?tipo=dia`, `?tag=natal`, `?q=furadeira`.
- `acesso/painel/`: painel do Lucas (chat que monta o anúncio a partir do link, fila do botão "Mandar pro Lucas", categorias, códigos de afiliado). `acesso/painel/dash/`: métricas.
- **Por que vale** (`veredito`): uma frase do Lucas, até 160 caracteres, que aparece no cartão e no detalhe do produto. Preenche no formulário do anúncio. A IA não escreve essa frase: é opinião sua.
- `comum.js` > `GRUPOS`: departamentos do menu (Roupas, Calçados, Acessórios, Cuidados, Tech & Setup, Casa & Jardim). Categoria nova cai no departamento pelas `pistas` do nome; o que não encaixar vai para "Mais".
- `comum.js` > `CAMPANHA`: especial sazonal (hoje: Presentes de Natal, até 26/12). Para a próxima, troque nome, tag, textos, imagem e data.
- `comum.js` > `COMUNIDADE`: grupo de WhatsApp. Com o link vazio, o popup não aparece. Quando criar o grupo, cole o link e gere o QR: `pip install segno` e `python3 -c "import segno; segno.make('LINK', error='h').save('img/comunidade-qr.svg', scale=10, border=0, dark='#49382F', light=None)"`. Depois acrescente no rodapé do `index.html`: `<li><a href="LINK" data-comunidade>Grupo no WhatsApp</a></li>`.
- `img/`: fotos de categoria e banners do Unsplash (licença livre para uso comercial, sem obrigação de crédito; o rodapé dá o crédito mesmo assim).
- Menu: os 6 departamentos e as 25 subcategorias aparecem sempre. Cada departamento abre um painel com foto e frase (`foto` e `frase` em `GRUPOS`, `comum.js`); subcategoria sem oferta aparece como "em breve", sem link.
- Identidade: tons terrosos editoriais. Marrom café `#49382F` (estrutura), oliva `#77745B` (botões e selos), areia `#D8C8B5`, off-white `#F4F0E9` (fundo) e grafite `#292929` (texto); títulos em Playfair Display, texto em Inter. As variáveis de cor em `base.css` mantêm os nomes da base da Genally (`--bordo` é o café, `--caramelo` é o oliva dos botões).

Sem `config.js` preenchido, tudo roda em modo demonstração com produtos de exemplo.
Backend: `supabase/README.md` (rode `supabase/SETUP-COMPLETO.sql` uma vez no projeto novo).

Testar localmente: `python3 -m http.server` na raiz e abra http://localhost:8000/ e http://localhost:8000/acesso/painel/

Depois de mudar qualquer JS, CSS ou HTML: `python3 ferramentas/versionar.py` (carimba `?v=<versão>` para o navegador não misturar arquivo novo com antigo).
