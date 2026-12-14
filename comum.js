// Utilidades compartilhadas entre vitrine e painel.

export const LOJAS = [
  { chave: "link_ml", id: "ml", nome: "Mercado Livre", botao: "Comprar no Mercado Livre", dominios: /(^|\.)(mercadoli(vre|bre)\.com(\.br)?|meli\.la)$/ },
  { chave: "link_amazon", id: "amazon", nome: "Amazon", botao: "Comprar na Amazon", dominios: /(^|\.)(amazon\.com(\.br)?|amzn\.to|a\.co)$/ },
  { chave: "link_shopee", id: "shopee", nome: "Shopee", botao: "Comprar na Shopee", dominios: /(^|\.)(shopee\.com\.br|shp\.ee)$/ },
  { chave: "link_tiktok", id: "tiktok", nome: "TikTok Shop", botao: "Comprar no TikTok", dominios: /(^|\.)tiktok\.com$/ },
];

// Qualquer link de loja (LOJAS) começa um anúncio no chat; a loja do link vira o botão de compra.
// A API do Mercado Livre exige um app (que hoje não conseguimos criar). Sem ele, o link não é lido
// automaticamente: o caminho principal é link + print do anúncio (ou foto + nome + preço).
// Se um dia o app existir (secrets ML_CLIENT_ID/ML_CLIENT_SECRET), mude para true.
export const LEITURA_AUTOMATICA_ML = true; // o assistente (Claude) abre o link do anúncio

export const TIPOS = {
  dia: { nome: "Promo do dia", curto: "do dia" },
  semana: { nome: "Promo da semana", curto: "da semana" },
  achadinho: { nome: "Vale a pena", curto: "vale a pena" },
};

export function linkValido(url, loja) {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) && loja.dominios.test(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function lojasDoProduto(p) {
  return LOJAS.filter((l) => p[l.chave]);
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export function dinheiro(v) {
  return v == null ? "" : brl.format(v);
}

export function desconto(p) {
  if (!p.preco || !p.preco_original || p.preco_original <= p.preco) return 0;
  return Math.round((1 - p.preco / p.preco_original) * 100);
}

export function quando(iso) {
  const d = new Date(iso);
  const data = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${data} às ${hora}`;
}

export function semAcento(s) {
  return (s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function estrelas(nota) {
  if (!nota) return "";
  const cheias = Math.round(nota);
  return "★".repeat(cheias) + "☆".repeat(5 - cheias);
}

export function milhar(n) {
  return new Intl.NumberFormat("pt-BR").format(n);
}

export function expiracaoPara(tipo) {
  if (tipo === "dia") {
    const d = new Date();
    d.setHours(23, 59, 59, 0);
    return d.toISOString();
  }
  if (tipo === "semana") return new Date(Date.now() + 7 * 86400000).toISOString();
  return null;
}

// Categorias de fábrica. A lista que vale é a da tabela "categorias" (editada no painel);
// esta só é usada enquanto a tabela não existe ou no modo demonstração.
export const CATEGORIAS_PADRAO = [
  ["Camisetas", "img/cat-roupas.webp"],
  ["Camisas & Polos", "img/cat-polos.webp"],
  ["Calças & Bermudas", "img/cat-calcas.webp"],
  ["Moletons & Jaquetas", "img/cat-jaquetas.webp"],
  ["Cuecas & Meias", "img/cat-meias.webp"],
  ["Tênis", "img/cat-calcados.webp"],
  ["Sapatos & Botas", "img/cat-sapatos.webp"],
  ["Chinelos & Sandálias", "img/cat-chinelos.webp"],
  ["Relógios", "img/cat-acessorios.webp"],
  ["Carteiras & Cintos", "img/cat-carteiras.webp"],
  ["Óculos", "img/cat-oculos.webp"],
  ["Mochilas & Malas", "img/cat-mochilas.webp"],
  ["Barba", "img/cat-barba.webp"],
  ["Cabelo", "img/cat-cabelo.webp"],
  ["Perfumes", "img/cat-cuidados.webp"],
  ["Skincare", "img/cat-skincare.webp"],
  ["Fones & Som", "img/cat-fones.webp"],
  ["Setup & Escritório", "img/cat-tech.webp"],
  ["Smartwatch", "img/cat-smartwatch.webp"],
  ["Games", "img/cat-games.webp"],
  ["Ferramentas", "img/cat-ferramentas.webp"],
  ["Reforma & Manutenção", "img/cat-reforma.webp"],
  ["Jardim & Área externa", "img/cat-jardim.webp"],
  ["Churrasco", "img/cat-churrasco.webp"],
  ["Organização & Garagem", "img/cat-garagem.webp"],
].map(([nome, imagem], i) => ({ id: `padrao-${i + 1}`, nome, imagem, ordem: (i + 1) * 10, ativa: true }));

// Departamentos do menu: agrupam as categorias como o visitante procura.
// Categoria nova entra sozinha no departamento certo pelas "pistas" do nome; se nenhuma bater, vai para "Mais".
// A ordem dentro de cada departamento segue a ordem das categorias no painel.
export const GRUPOS = [
  { id: "roupas", foto: "img/hero-estilo.webp", frase: "O básico que veste bem. Começa por aqui.", nome: "Roupas", curto: "Roupas", cats: ["Camisetas", "Camisas & Polos", "Calças & Bermudas", "Moletons & Jaquetas", "Cuecas & Meias"],
    pistas: /roupa|camis|polo|calca|bermuda|short|moleton|jaqueta|casaco|blusa|cueca|meia|pijama|jeans|regata|terno|blazer/ },
  { id: "calcados", foto: "img/cat-sapatos.webp", frase: "Sapato diz muito antes de você falar.", nome: "Calçados", curto: "Calçados", cats: ["Tênis", "Sapatos & Botas", "Chinelos & Sandálias"],
    pistas: /calcad|tenis|sapat|bota|chinelo|sandalia|mocassim|sneaker/ },
  { id: "acessorios", foto: "img/hero-guarda-roupa.webp", frase: "Detalhe simples que fecha o visual.", nome: "Acessórios", curto: "Acessórios", cats: ["Relógios", "Carteiras & Cintos", "Óculos", "Mochilas & Malas"],
    pistas: /acessor|relogio|carteira|cinto|oculos|mochila|mala|bone|chapeu|pulseira|corrente|anel/ },
  { id: "cuidados", foto: "img/cat-barba.webp", frase: "Barba, cabelo e cheiro bom sem gastar muito.", nome: "Cuidados", curto: "Cuidados", cats: ["Barba", "Cabelo", "Perfumes", "Skincare"],
    pistas: /barba|cabelo|perfum|skin|pele|barbead|aparador|desodor|shampoo|pomada|higiene|cuidado|protetor/ },
  { id: "tech", foto: "img/cat-tech.webp", frase: "Setup que funciona e não pesa no bolso.", nome: "Tech & Setup", curto: "Tech", cats: ["Fones & Som", "Setup & Escritório", "Smartwatch", "Games"],
    pistas: /tech|fone|som|caixa de som|setup|escritorio|monitor|teclado|mouse|smartwatch|game|console|celular|carregador|cabo|notebook/ },
  { id: "casa", foto: "img/hero-ferramentas.webp", frase: "Ferramenta certa pra casa ficar em ordem.", nome: "Casa & Jardim", curto: "Casa", cats: ["Ferramentas", "Reforma & Manutenção", "Jardim & Área externa", "Churrasco", "Organização & Garagem"],
    pistas: /casa|ferrament|furadeira|parafus|reforma|manuten|eletric|hidraul|pintura|jardim|grama|externa|churras|grelha|organiza|garagem|carro|cozinha/ },
];
export const GRUPO_MAIS = { id: "mais", nome: "Mais", curto: "Mais", cats: [] };

// Ordem de verificação das pistas: Tech antes de Acessórios ("Smartwatch" x relógio),
// Casa antes de Roupas ("Organização" não é roupa), Calçados antes de Roupas.
const ORDEM_PISTAS = ["tech", "cuidados", "casa", "calcados", "acessorios", "roupas"];
export function grupoDaCategoria(nome) {
  const n = semAcento(nome);
  if (!n) return GRUPO_MAIS;
  const exato = GRUPOS.find((g) => g.cats.some((c) => semAcento(c) === n));
  if (exato) return exato;
  for (const id of ORDEM_PISTAS) { const g = GRUPOS.find((x) => x.id === id); if (g.pistas.test(n)) return g; }
  return GRUPO_MAIS;
}
// Imagem de fábrica para categoria sem foto: primeiro pelo nome exato, depois por palavra-chave.
const IMAGENS_PISTA = [
  [/barba|barbead|aparador/, "img/cat-barba.webp"],
  [/perfum|fragran|colonia|cuidado|skin|cabelo/, "img/cat-cuidados.webp"],
  [/fone|som|audio/, "img/cat-fones.webp"],
  [/setup|escritorio|monitor|teclado|mouse|game|tech/, "img/cat-tech.webp"],
  [/churras|grelha|faca/, "img/cat-churrasco.webp"],
  [/ferrament|furadeira|parafus|reforma|manuten|garagem/, "img/cat-ferramentas.webp"],
  [/relogio|acessor/, "img/cat-acessorios.webp"],
  [/tenis|calcad|sneaker/, "img/cat-calcados.webp"],
  [/calca|bermuda|jeans/, "img/cat-calcas.webp"],
  [/camiset|roupa|basico/, "img/cat-roupas.webp"],
];
export function imagemPadraoCategoria(nome) {
  const n = semAcento(nome);
  if (!n) return "";
  const exata = CATEGORIAS_PADRAO.find((c) => semAcento(c.nome) === n && c.imagem);
  if (exata) return exata.imagem;
  return IMAGENS_PISTA.find(([re]) => re.test(n))?.[1] ?? "";
}

export const grupoPorId = (id) => (id === "mais" ? GRUPO_MAIS : GRUPOS.find((g) => g.id === id) ?? null);

// Comunidade (grupo de WhatsApp). Enquanto o link estiver vazio, o popup e o link do rodapé não aparecem.
// Quando criar o grupo: cole o link aqui e gere o QR (SITE.md explica).
export const COMUNIDADE = {
  nome: "",
  link: "",
  qr: "img/comunidade-qr.svg",
};

// Especial sazonal. Produtos com a tag abaixo entram no destaque da home.
// Para a próxima campanha, troque nome, tag, textos e a data final.
export const CAMPANHA = {
  tag: "natal",
  nome: "Presentes de Natal",
  curto: "Natal",
  chamada: "Presente que homem usa de verdade",
  texto: "Nada de caneca e meia de bichinho. Coisa útil, bonita e com preço que faz sentido.",
  imagem: "img/hero-basico.webp",
  ate: "2026-12-26T23:59:59-03:00",
};

export function campanhaAtiva(agora = new Date()) {
  return !!CAMPANHA.tag && agora < new Date(CAMPANHA.ate);
}

export function naCampanha(p) {
  return (p.tags ?? []).some((t) => semAcento(t) === CAMPANHA.tag);
}
