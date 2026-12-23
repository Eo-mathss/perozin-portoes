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
const abertura = $('.abertura'), estado = $('#estado'), estreita = matchMedia('(max-width: 760px)');
const cameraTopo = () => (estreita.matches ? [380, 0, 580, 430] : [0, 0, 1400, 430]);
const btAbrir = $('[data-controle=abrir]');

// Som feito na hora, sem arquivo: bip do controle e ronco do motor. Começa desligado.
let audio = null, comSom = false, ronco = null;
function bip() {
  if (!comSom) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.value = 1900; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.14);
}
function motorSom(ligado) {
  if (ronco && (!ligado || !comSom)) { const t = audio.currentTime; ronco.g.gain.setTargetAtTime(0.0001, t, 0.05); ronco.o.stop(t + 0.3); ronco = null; }
  if (ligado && comSom && !ronco) {
    const o = audio.createOscillator(), filtro = audio.createBiquadFilter(), g = audio.createGain();
    o.type = 'sawtooth'; o.frequency.value = 74; filtro.type = 'lowpass'; filtro.frequency.value = 420;
    g.gain.setValueAtTime(0.0001, audio.currentTime); g.gain.setTargetAtTime(0.09, audio.currentTime, 0.08);
    o.connect(filtro).connect(g).connect(audio.destination); o.start(); ronco = { o, g };
  }
}
function ligarSom(sim) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio = audio || new Audio();
  audio.resume(); comSom = sim;
  if (sim) bip(); else motorSom(false);
}
const topo = window.criarCena($('#cena-topo'), {
  camera: cameraTopo(),
  aoParar: () => motorSom(false),
  aoMudar: ({ alvo, pos, aviso }) => {
    estado.textContent = aviso || (pos === alvo ? (alvo ? 'Portão aberto.' : 'Portão fechado.') : (alvo ? 'Abrindo…' : 'Fechando…'));
    $('span', btAbrir).textContent = alvo ? 'Fechar' : 'Abrir';
    motorSom(pos !== alvo);
  },
});
estreita.addEventListener('change', () => topo.camera(cameraTopo()));
$('.remoto').addEventListener('click', (e) => {
  const b = e.target.closest('[data-controle]');
  if (!b) return;
  const c = b.dataset.controle;
  bip(); $('.remoto').classList.add('usado');
  if (c === 'abrir') return topo.alternar();
  if (c === 'bola') return topo.bola();
  const sim = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', sim);
  if (c === 'som') { ligarSom(sim); estado.textContent = sim ? 'Som ligado. Aperte Abrir.' : 'Som desligado.'; return; }
  topo[c](sim);
  if (c === 'noite') abertura.classList.toggle('de-noite', sim);
  estado.textContent = c === 'raiox' ? (sim ? 'Raio-x: veja o motor atrás do muro.' : 'Raio-x desligado.') : (sim ? 'Noite.' : 'Dia.');
});

// ---------- peças ----------
const PECAS = {
  motores: ['Motores', 'Para portão deslizante e basculante.', 'O motor certo depende do peso do portão e de quantas vezes ele abre por dia. Diga o que você tem e a gente indica.', 'Quero saber sobre motor para portão.'],
  placas: ['Placas', 'A placa é o cérebro do motor.', 'Recebe o sinal do controle e manda abrir, parar e fechar. Raio e queda de energia são as causas mais comuns de queima.', 'Preciso de uma placa para motor de portão.'],
  sensores: ['Sensores', 'Fazem o portão voltar se tiver algo no caminho.', 'Ficam um de cada lado da passagem. Quando alguém, um carro ou um bicho cruza a linha, o portão reabre.', 'Quero saber sobre sensor para portão.'],
  fim: ['Fim de curso', 'Avisa o motor onde parar.', 'Se o portão bate no final ou para antes da hora, muitas vezes é ele que está desregulado ou com defeito.', 'Meu portão não para no lugar certo. Acho que é o fim de curso.'],
  controles: ['Controles', 'Controle novo, cópia ou reposição.', 'Perdeu, quebrou ou quer mais um para a família? Mande uma foto do seu para a gente ver o modelo.', 'Preciso de controle para o meu portão.'],
  pecas: ['Reposição', 'Engrenagem, cremalheira e outras peças que gastam.', 'Barulho de dente pulando costuma ser engrenagem ou cremalheira gasta. Trocar cedo evita forçar o motor.', 'Preciso de uma peça de reposição para o meu portão.'],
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
const DEFEITOS = [
  ['Não dá sinal nenhum', 'Veja se o disjuntor caiu e se tem energia na tomada do motor.', 'Placa, fusível ou alimentação elétrica.'],
  ['Faz barulho e não anda', 'Veja se o motor não ficou destravado para uso manual.', 'Capacitor, engrenagem gasta ou portão travado no trilho.'],
  ['Fecha e volta sozinho', 'Limpe a lente dos sensores com pano seco e tire o que estiver na frente.', 'Sensor desalinhado ou força mal regulada.'],
  ['Não para no lugar certo', 'Evite usar pelo controle até resolver, para não bater.', 'Fim de curso desregulado ou com defeito.'],
  ['Controle só pega de perto', 'Troque a bateria do controle.', 'Antena, receptor ou o próprio controle.'],
  ['Está pesado ou fazendo barulho', 'Veja se tem pedra ou sujeira no trilho.', 'Roldana, trilho, mola, cabo ou cremalheira.'],
];
const sintomas = $('#sintomas'), laudo = $('#laudo');
sintomas.innerHTML = DEFEITOS.map(([t], i) => `<button type="button" data-i="${i}" aria-pressed="false">${t}</button>`).join('');
function diagnosticar(i) {
  const [t, tente, causa] = DEFEITOS[i];
  $$('button', sintomas).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  $('h3', laudo).textContent = t; $('.tente', laudo).textContent = tente; $('.causa', laudo).textContent = causa;
  $('.zap', laudo).href = window.linkZap(`Olá! Meu portão está com problema: ${t.toLowerCase()}. Podem me ajudar?`);
}
sintomas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { diagnosticar(+b.dataset.i); if (matchMedia('(max-width: 860px)').matches) laudo.scrollIntoView({ block: 'nearest' }); } });
diagnosticar(0);

// ---------- WhatsApp flutuante: some quando já há outro botão na tela ----------
const flutua = $('.flutua'), naTela = new Set();
const olho = new IntersectionObserver((es) => { es.forEach((e) => naTela[e.isIntersecting ? 'add' : 'delete'](e.target)); flutua.classList.toggle('escondida', naTela.size > 0); });
$$('main .zap, #monte-form, .remoto, .servicos, .vitrine').forEach((z) => olho.observe(z));
