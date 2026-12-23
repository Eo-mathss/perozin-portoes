// Interface da página. O desenho da casa fica em cena.js e o montador em monte.js.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const site = window.SITE;

// ---------- dados do config.js ----------
window.linkZap = (msg) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
$$('[data-nome]').forEach((e) => { e.textContent = site.nome; });
$$('[data-zap]').forEach((a) => { a.href = window.linkZap(a.dataset.zap || 'Olá! Vim pelo site e gostaria de um orçamento.'); a.target = '_blank'; a.rel = 'noopener'; });
// Trechos com data-se="cidade" só aparecem quando o config tem aquele dado.
$$('[data-se]').forEach((e) => { const v = site[e.dataset.se]; e.hidden = !v; $$('[data-valor-site]', e).forEach((x) => { x.textContent = v; }); });
if (site.instagram) $('#insta').href = 'https://instagram.com/' + site.instagram;

// ---------- menu e letra maior ----------
const menu = $('#menu'), btnMenu = $('#btn-menu');
const abrirMenu = (sim) => { menu.classList.toggle('aberto', sim); btnMenu.setAttribute('aria-expanded', sim); btnMenu.textContent = sim ? 'Fechar' : 'Menu'; };
btnMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('click', (e) => { if (!e.target.closest('.barra')) abrirMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrirMenu(false); btnMenu.focus(); } });
const btnLetra = $('#btn-letra');
const letra = (sim) => { document.documentElement.classList.toggle('letra-maior', sim); btnLetra.setAttribute('aria-pressed', sim); };
try { letra(localStorage.getItem('letra') === '1'); } catch { /* sem armazenamento */ }
btnLetra.addEventListener('click', () => { const sim = btnLetra.getAttribute('aria-pressed') !== 'true'; letra(sim); try { localStorage.setItem('letra', sim ? '1' : '0'); } catch { /* idem */ } });

// ---------- abertura: controle remoto ----------
const estado = $('#estado'), estreita = matchMedia('(max-width: 760px)');
const cameraTopo = () => (estreita.matches ? [380, 0, 580, 430] : [0, 0, 1400, 430]);
const btAbrir = $('[data-controle=abrir]');
const topo = window.criarCena($('#cena-topo'), {
  camera: cameraTopo(),
  aoMudar: ({ alvo, pos, aviso }) => {
    estado.textContent = aviso || (pos === alvo ? (alvo ? 'Portão aberto.' : 'Portão fechado.') : (alvo ? 'Abrindo…' : 'Fechando…'));
    $('span', btAbrir).textContent = alvo ? 'Fechar' : 'Abrir';
  },
});
estreita.addEventListener('change', () => topo.camera(cameraTopo()));
$('.remoto').addEventListener('click', (e) => {
  const b = e.target.closest('[data-controle]');
  if (!b) return;
  const c = b.dataset.controle;
  $('.remoto').classList.add('usado');
  if (c === 'abrir') return topo.alternar();
  if (c === 'bola') return topo.bola();
  const sim = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', sim);
  topo.raiox(sim);
  estado.textContent = sim ? 'Raio-x: veja o motor atrás do muro.' : 'Raio-x desligado.';
});

// ---------- peças ----------
const PECAS = {
  motores: ['Motores', 'Para portão deslizante e basculante.', 'O motor certo depende do peso do portão e de quantas vezes ele abre por dia. Diga o que você tem e a gente indica.', 'Quero saber sobre motor para portão.'],
  placas: ['Placas', 'A placa é o cérebro do motor.', 'Recebe o sinal do controle e manda abrir, parar e fechar. A gente confere o modelo certo para o seu motor.', 'Preciso de uma placa para motor de portão.'],
  sensores: ['Sensores', 'Fazem o portão voltar se tiver algo no caminho.', 'Ficam um de cada lado da passagem. Quando alguém, um carro ou um bicho cruza a linha, o portão reabre.', 'Quero saber sobre sensor para portão.'],
  fim: ['Fim de curso', 'Avisa o motor onde parar.', 'É ele que faz o portão parar certinho, aberto ou fechado. A gente regula ou troca.', 'Preciso de ajuda com o fim de curso do meu portão.'],
  controles: ['Controles', 'Controle novo, cópia ou reposição.', 'Perdeu, quebrou ou quer mais um para a família? Mande uma foto do seu para a gente ver o modelo.', 'Preciso de controle para o meu portão.'],
  pecas: ['Reposição', 'Engrenagem, cremalheira e outras peças que gastam.', 'Com o uso, essas peças se desgastam. A gente confere e troca o que precisar.', 'Preciso de uma peça de reposição para o meu portão.'],
  eletrica: ['Parte elétrica', 'Do quadro de luz até o motor.', 'Ponto de energia, disjuntor próprio, fiação e aterramento, para o motor trabalhar com segurança.', 'Preciso da parte elétrica para o motor do portão.'],
  instalacao: ['Instalação', 'Você recebe o portão funcionando.', 'A gente instala o motor, regula a força e o ponto de parada, cadastra os controles e mostra como abrir na mão se faltar luz.', 'Quero um orçamento de instalação de motor de portão.'],
};
const abas = $('#abas'), painel = $('#peca');
const cenaPecas = window.criarCena($('#cena-pecas'), { camera: [745, 195, 280, 210] });
cenaPecas.raiox(true);
abas.innerHTML = Object.entries(PECAS).map(([id, [t]]) => `<button role="tab" type="button" id="aba-${id}" data-id="${id}" aria-controls="peca">${t}</button>`).join('');
function mostrarPeca(id) {
  const [titulo, resumo, texto, msg] = PECAS[id];
  $$('button', abas).forEach((b) => { const a = b.dataset.id === id; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1; });
  painel.setAttribute('aria-labelledby', 'aba-' + id);
  $('h3', painel).textContent = titulo; $('.resumo', painel).textContent = resumo; $('.texto', painel).textContent = texto;
  $('.zap', painel).href = window.linkZap('Olá! ' + msg);
  cenaPecas.foco(id);
}
abas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mostrarPeca(b.dataset.id); });
abas.addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const t = $$('button', abas), n = t[(t.indexOf(document.activeElement) + d + t.length) % t.length];
  mostrarPeca(n.dataset.id); n.focus();
});
mostrarPeca('motores');

// ---------- defeitos ----------
// Só orientação básica para leigo. Causa provável e conserto ficam com o técnico, a pedido do dono.
const DEFEITOS = [
  ['Não dá sinal nenhum', 'Veja se tem luz no resto da casa. Se tiver, chame a gente.'],
  ['Faz barulho e não anda', 'Pare de apertar o controle, para não forçar o motor, e chame a gente.'],
  ['Fecha e volta sozinho', 'Veja se não tem nada parado na passagem do portão. Se continuar, chame a gente.'],
  ['Não para no lugar certo', 'Evite usar o portão até a gente olhar, para ele não bater.'],
  ['Controle só pega de perto', 'Se tiver outro controle, teste com ele. Se continuar, chame a gente.'],
  ['Está pesado ou fazendo barulho', 'Não force o portão. Quanto antes a gente olhar, menor a chance de estragar mais.'],
];
const sintomas = $('#sintomas'), laudo = $('#laudo');
sintomas.innerHTML = DEFEITOS.map(([t], i) => `<button type="button" data-i="${i}" aria-pressed="false">${t}</button>`).join('');
function diagnosticar(i) {
  const [t, dica] = DEFEITOS[i];
  $$('button', sintomas).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  $('h3', laudo).textContent = t; $('.dica', laudo).textContent = dica;
  $('.zap', laudo).href = window.linkZap(`Olá! Meu portão está com problema: ${t.toLowerCase()}. Podem me ajudar?`);
}
sintomas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { diagnosticar(+b.dataset.i); if (matchMedia('(max-width: 860px)').matches) laudo.scrollIntoView({ block: 'nearest' }); } });
diagnosticar(0);

// ---------- mural de fotos: a lista é gerada sozinha a partir da pasta fotos/ ----------
let fotos = [];
const mural = $('#fotos'), ampliar = $('#ampliar'), setas = $('.setas');
let fotoAtual = 0;
const dataBr = (d) => d.split('-').reverse().join('/');
// Uma fileira só, que desliza. As fotos fora da tela carregam só quando chegam perto.
function montarMural() {
  fotos.forEach((f, i) => {
    const fig = document.createElement('figure'), bt = document.createElement('button'), img = new Image(), leg = document.createElement('figcaption'), dia = document.createElement('small');
    bt.type = 'button'; bt.setAttribute('aria-label', 'Ampliar foto: ' + (f.legenda || 'serviço de ' + dataBr(f.data)));
    img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.width = f.largura; img.height = f.altura; img.src = 'fotos/' + encodeURIComponent(f.arquivo);
    leg.textContent = f.legenda; dia.textContent = dataBr(f.data); leg.append(dia);
    bt.append(img); fig.append(bt, leg); mural.append(fig);
    bt.addEventListener('click', () => { verFoto(i); ampliar.showModal(); });
  });
  conferirSetas();
}
function conferirSetas() {
  const sobra = mural.scrollWidth - mural.clientWidth;
  setas.hidden = sobra < 4;
  $('[data-desliza="-1"]', setas).disabled = mural.scrollLeft < 4;
  $('[data-desliza="1"]', setas).disabled = mural.scrollLeft > sobra - 4;
}
setas.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) mural.scrollBy({ left: +b.dataset.desliza * mural.clientWidth * 0.8 });
});
mural.addEventListener('scroll', conferirSetas, { passive: true });
addEventListener('resize', conferirSetas);
function verFoto(i) {
  fotoAtual = (i + fotos.length) % fotos.length;
  const f = fotos[fotoAtual], img = $('img', ampliar);
  img.src = 'fotos/' + encodeURIComponent(f.arquivo); img.alt = f.legenda || 'Foto de serviço';
  $('p', ampliar).textContent = [f.legenda, dataBr(f.data)].filter(Boolean).join(' · ');
}
// O endereço muda a cada minuto, para foto nova aparecer logo e não ficar presa no cache.
const listaFotos = document.createElement('script');
listaFotos.src = 'fotos/lista.js?t=' + Math.floor(Date.now() / 60000);
listaFotos.onload = () => {
  fotos = window.FOTOS || [];
  $$('[data-passo]', ampliar).forEach((b) => { b.hidden = fotos.length < 2; });
  if (!fotos.length) return;
  $$('[data-mural]').forEach((e) => { e.hidden = false; });
  montarMural();
  // A foto mais recente vira o cartão de novidades da abertura.
  const nova = $('#novidade');
  $('img', nova).src = 'fotos/' + encodeURIComponent(fotos[0].arquivo);
  $('#novidade-legenda').textContent = fotos[0].legenda || 'Serviço de ' + dataBr(fotos[0].data);
  nova.hidden = false;
  $('.abertura').classList.add('com-novidade');
};
document.head.append(listaFotos);
ampliar.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target === ampliar || b?.hasAttribute('data-fechar')) ampliar.close();
  else if (b) verFoto(fotoAtual + +b.dataset.passo);
});
ampliar.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); verFoto(fotoAtual + d); } });

// ---------- WhatsApp flutuante: some quando já há outro botão na tela ----------
const flutua = $('.flutua'), naTela = new Set();
const olho = new IntersectionObserver((es) => { es.forEach((e) => naTela[e.isIntersecting ? 'add' : 'delete'](e.target)); flutua.classList.toggle('escondida', naTela.size > 0); });
$$('main .zap, #monte-form, .remoto, .servicos, .vitrine').forEach((z) => olho.observe(z));
