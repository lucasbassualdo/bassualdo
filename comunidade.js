// Popup da comunidade (grupo de WhatsApp), 4 s depois de entrar no site.
// Quem fecha não vê de novo por 3 dias; quem entra no grupo não vê mais.
import { COMUNIDADE, esc } from "./comum.js?v=7701caec65";

const CHAVE = "bassualdo-comunidade";
const ESPERA = 4000;
const PAUSA_DIAS = 3;

const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || "{}"); } catch { return {}; } };
const gravar = (v) => { try { localStorage.setItem(CHAVE, JSON.stringify({ ...ler(), ...v })); } catch {} };

function podeMostrar() {
  if (!COMUNIDADE.link) return false; // grupo ainda não criado
  if (navigator.webdriver && !localStorage.getItem("bassualdo-testar-popup")) return false;
  const s = ler();
  if (s.entrou) return false;
  if (s.fechado && Date.now() - s.fechado < PAUSA_DIAS * 86400000) return false;
  return true;
}

const ZAP = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>`;

function montar() {
  const d = document.createElement("dialog");
  d.className = "comunidade";
  d.setAttribute("aria-labelledby", "comunidade-titulo");
  d.tabIndex = -1; // foco vai para a janela, não para um botão (sem anel de foco ao abrir)
  d.innerHTML = `
    <button class="comunidade__fechar" type="button" aria-label="Fechar" data-fechar>×</button>
    <div class="comunidade__faixa" aria-hidden="true">
      <img src="img/cat-roupas.webp" alt=""><img src="img/cat-ferramentas.webp" alt=""><img src="img/cat-acessorios.webp" alt="">
    </div>
    <div class="comunidade__grid">
      <div class="comunidade__qr">
        <div class="comunidade__qr-cartao"><img src="${esc(COMUNIDADE.qr)}" alt="QR code do grupo de WhatsApp" width="200" height="200"></div>
        <p>Aponte a câmera do celular<br>para entrar no grupo</p>
      </div>
      <div class="comunidade__texto">
        <p class="comunidade__kicker">Grupo do Bassualdo</p>
        <h2 id="comunidade-titulo">A promo boa chega primeiro no grupo</h2>
        <p>Entra no grupo e recebe a promo do dia e da semana assim que eu achar, com o motivo de valer a pena. Sem spam, sem corrente. É grátis e você sai quando quiser.</p>
        <a class="comunidade__botao" href="${esc(COMUNIDADE.link)}" target="_blank" rel="noopener" data-entrar>${ZAP} Entrar no grupo</a>
        <p class="comunidade__nome">${esc(COMUNIDADE.nome)}</p>
        <button class="comunidade__depois" type="button" data-fechar>Agora não</button>
      </div>
    </div>`;
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-fechar]")) { gravar({ fechado: Date.now() }); d.close(); }
    if (e.target.closest("[data-entrar]")) { gravar({ entrou: true }); setTimeout(() => d.close(), 300); }
  });
  d.addEventListener("cancel", () => gravar({ fechado: Date.now() }));
  document.body.append(d);
  return d;
}

export function abrirComunidade() {
  const d = document.querySelector("dialog.comunidade") || montar();
  if (!d.open) { d.showModal(); d.focus(); }
}

export function agendarComunidade() {
  if (!podeMostrar()) return;
  let tentativas = 0;
  const tentar = () => {
    // não interrompe quem está vendo um produto: espera a janela fechar
    if (document.querySelector("dialog[open]") && tentativas++ < 10) return setTimeout(tentar, 3000);
    if (podeMostrar()) abrirComunidade();
  };
  setTimeout(tentar, ESPERA);
}

// Qualquer link com data-comunidade abre o popup (ex.: rodapé), mesmo para quem já fechou.
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-comunidade]");
  if (!a || !COMUNIDADE.link) return;
  e.preventDefault();
  abrirComunidade();
});
