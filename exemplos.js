// Dados FICTÍCIOS só para o modo demonstração. Somem quando o Supabase é conectado.
function foto(emoji, cor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${cor}"/><text x="200" y="230" font-size="150" text-anchor="middle">${emoji}</text><text x="200" y="350" font-size="26" text-anchor="middle" fill="#14284A" font-family="sans-serif" opacity=".6">EXEMPLO</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const agora = Date.now();
const dia = 86400000;
const fimDoDia = new Date(); fimDoDia.setHours(23, 59, 59, 0);

export const EXEMPLOS = [
  { titulo: "Kit 3 camisetas básicas 100% algodão (exemplo)", categoria: "Camisetas", tags: ["básico", "algodão", "camiseta"], tipo: "dia", preco: 109.9, preco_original: 169.9, avaliacao_media: 4.7, avaliacao_total: 8120, emoji: "👕", cor: "#E6ECE8", lojas: ["amazon", "shopee"],
    veredito: "Malha mais grossa, não fica transparente. Preta, branca e cinza: combina com qualquer calça." },
  { titulo: "Calça jeans slim com elastano (exemplo)", categoria: "Calças & Bermudas", tags: ["jeans", "calça", "básico"], tipo: "semana", preco: 129.9, preco_original: 199.9, avaliacao_media: 4.5, avaliacao_total: 3410, emoji: "👖", cor: "#DDE3EC", lojas: ["amazon"],
    veredito: "Slim sem apertar: o elastano dá conforto pra sentar e a lavagem escura serve do trabalho ao bar." },
  { titulo: "Tênis branco casual de couro sintético (exemplo)", categoria: "Tênis", tags: ["tênis", "branco", "casual"], tipo: "achadinho", preco: 159.9, preco_original: 229.9, avaliacao_media: 4.6, avaliacao_total: 5402, emoji: "👟", cor: "#EFF2F0", lojas: ["amazon", "shopee", "tiktok"],
    veredito: "O tênis que vai com tudo. Solado costurado, não descola na primeira chuva." },
  { titulo: "Relógio analógico com pulseira de couro (exemplo)", categoria: "Relógios", tags: ["relógio", "couro", "natal"], tipo: "semana", preco: 189.0, preco_original: 289.0, avaliacao_media: 4.6, avaliacao_total: 1980, emoji: "⌚", cor: "#E6ECE8", lojas: ["amazon", "shopee"],
    veredito: "Mostrador limpo, sem cara de brinquedo. Presente certo pra pai, irmão ou pra você mesmo." },
  { titulo: "Aparador de barba recarregável à prova d'água (exemplo)", categoria: "Barba", tags: ["barba", "aparador", "natal"], tipo: "dia", preco: 99.9, preco_original: 159.9, avaliacao_media: 4.7, avaliacao_total: 12873, emoji: "🪒", cor: "#DDE3EC", lojas: ["amazon", "tiktok"],
    veredito: "Bateria dura mais de uma semana e o pente tem 10 alturas. Resolve barba e acabamento." },
  { titulo: "Parafusadeira 12V com 2 baterias e maleta (exemplo)", categoria: "Ferramentas", tags: ["ferramenta", "parafusadeira", "natal"], tipo: "semana", preco: 249.9, preco_original: 379.9, avaliacao_media: 4.8, avaliacao_total: 7650, emoji: "🪛", cor: "#E3E9F1", lojas: ["amazon", "shopee"],
    veredito: "Pra uso em casa dá e sobra: monta móvel, pendura quadro, fura madeira. Duas baterias, você não fica na mão." },
  { titulo: "Fone bluetooth com cancelamento de ruído (exemplo)", categoria: "Fones & Som", tags: ["fone", "bluetooth", "natal"], tipo: "achadinho", preco: 199.0, preco_original: 349.0, avaliacao_media: 4.4, avaliacao_total: 7650, emoji: "🎧", cor: "#E6ECE8", lojas: ["amazon", "shopee", "tiktok"],
    veredito: "Cancelamento que funciona no ônibus e no avião, por um terço do preço dos famosos." },
  { titulo: "Kit churrasco faca, garfo e tábua de madeira (exemplo)", categoria: "Churrasco", tags: ["churrasco", "faca", "natal"], tipo: "dia", preco: 139.9, preco_original: 219.9, avaliacao_media: 4.8, avaliacao_total: 2210, emoji: "🥩", cor: "#E3E9F1", lojas: ["amazon"],
    veredito: "Lâmina inox que segura o fio e tábua grande de verdade. Bonito o bastante pra dar de presente." },
  { titulo: "Perfume masculino amadeirado 100 ml (exemplo)", categoria: "Perfumes", tags: ["perfume", "amadeirado"], tipo: "achadinho", preco: 119.9, preco_original: 179.9, avaliacao_media: 4.5, avaliacao_total: 980, emoji: "🧴", cor: "#DDE3EC", lojas: ["amazon", "tiktok"],
    veredito: "Cheiro de homem arrumado sem ser enjoativo. Fixa bem o dia todo e não pesa no calor." },
  { titulo: "Mangueira expansível 15 m com esguicho 7 jatos (exemplo)", categoria: "Jardim & Área externa", tags: ["jardim", "mangueira", "quintal"], tipo: "achadinho", preco: 69.9, preco_original: 99.9, avaliacao_media: 4.3, avaliacao_total: 4100, emoji: "🌿", cor: "#E1EBE4", lojas: ["shopee"],
    veredito: "Encolhe sozinha quando fecha a torneira: guarda num balde. Lava carro e rega o quintal." },
  { titulo: "Carteira slim de couro com proteção RFID (exemplo)", categoria: "Carteiras & Cintos", tags: ["carteira", "couro", "natal"], tipo: "achadinho", preco: 59.9, preco_original: 89.9, avaliacao_media: 4.6, avaliacao_total: 3020, emoji: "💳", cor: "#E3E9F1", lojas: ["amazon", "shopee"],
    veredito: "Fina, cabe no bolso da frente e não faz volume. Couro que envelhece bonito." },
  { titulo: "Suporte articulado para monitor (exemplo)", categoria: "Setup & Escritório", tags: ["setup", "monitor", "home office"], tipo: "semana", preco: 149.9, preco_original: 229.9, avaliacao_media: 4.6, avaliacao_total: 1534, emoji: "🖥️", cor: "#DDE3EC", lojas: ["amazon"],
    veredito: "Monitor na altura do olho acaba com a dor no pescoço e libera a mesa inteira." },
].map((e, i) => ({
  id: `exemplo-${i + 1}`,
  created_at: new Date(agora - i * 3600000).toISOString(),
  link_ml: "https://www.mercadolivre.com.br/",
  ml_item_id: null,
  titulo: e.titulo,
  veredito: e.veredito ?? null,
  descricao: "Produto fictício do modo demonstração. Quando o Supabase estiver conectado, a descrição vem direto do anúncio no Mercado Livre.",
  preco: e.preco,
  preco_original: e.preco_original,
  fotos: [foto(e.emoji, e.cor)],
  avaliacao_media: e.avaliacao_media,
  avaliacao_total: e.avaliacao_total,
  categoria: e.categoria,
  tags: e.tags,
  tipo: e.tipo,
  expira_em: e.tipo === "dia" ? fimDoDia.toISOString() : e.tipo === "semana" ? new Date(agora + 7 * dia).toISOString() : null,
  link_amazon: e.lojas.includes("amazon") ? "https://www.amazon.com.br/" : null,
  link_shopee: e.lojas.includes("shopee") ? "https://shopee.com.br/" : null,
  link_tiktok: e.lojas.includes("tiktok") ? "https://www.tiktok.com/" : null,
  ativo: true,
  disponivel: true,
  preco_atualizado_em: new Date(agora - (i + 1) * 1800000).toISOString(),
}));

export function produtoDeExemploImportado(url) {
  return {
    ml_item_id: null,
    titulo: "Produto importado no modo demonstração",
    descricao: `No modo demonstração não há conexão com o Mercado Livre. Depois de conectar o Supabase, o título, as fotos, o preço, a descrição e as avaliações deste link vêm automaticamente:\n${url}`,
    preco: 99.9,
    preco_original: 149.9,
    fotos: [foto("🛍️", "#E6ECE8")],
    avaliacao_media: 4.7,
    avaliacao_total: 1200,
    categoria: "Camisetas",
    tags: ["exemplo"],
    disponivel: true,
  };
}
