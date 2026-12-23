// Casa com portão deslizante, desenhada em SVG. Usada na abertura e na seção de peças.
// O portão corre por trás do muro; o raio-x deixa o muro transparente e mostra o motor.
(() => {
  const CURSO = 372;              // quanto o portão anda, em unidades do desenho
  const VAO = [420, 800];         // começo e fim da passagem
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const faixa = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // Câmeras [x, y, largura, altura] e onde fica o anel amarelo de cada peça [x, y, raio].
  const FOCOS = {
    motores: { cam: [745, 195, 280, 210], anel: [881, 332, 62] },
    placas: { cam: [830, 268, 140, 105], anel: [907, 335, 27] },
    sensores: { cam: [390, 95, 440, 330], anel: [[414, 325, 17], [806, 325, 17]] },
    fim: { cam: [800, 240, 160, 120], anel: [[908, 288, 15], [886, 286, 9]] },
    controles: { cam: [830, 165, 280, 210], anel: [1010, 262, 44] },
    pecas: { cam: [780, 255, 160, 120], anel: [858, 306, 26] },
    eletrica: { cam: [850, 150, 360, 270], anel: [1130, 232, 42] },
    instalacao: { cam: [500, 65, 480, 360], anel: [] },
  };

  // Placa no muro, como o adesivo do Perozin. O telefone vem do config.js.
  const fone = (window.SITE.whatsapp || '').replace(/^55(\d\d)(\d{5})(\d{4})$/, '($1) $2-$3');
  const placa = `<g transform="translate(62 186)"><rect width="226" height="128" rx="4" fill="#fff"/><path d="M5 5h216v118H5z" fill="#c9cbd6"/><path d="M5 88q90-10 216 4v31H5z" fill="#ffc81a"/><path d="M5 86q90-10 216 5v4Q95 82 5 92z" fill="#d3261f"/>
    <path transform="translate(2 8) scale(1.12)" d="M43 3 17 30h11L14 44h12l-8 18 31-27H37l12-15H36z" fill="#ffc81a" stroke="#d3261f" stroke-width="2.500" stroke-linejoin="round"/>
    <g fill="#18212b" font-weight="800"><text x="62" y="37" font-size="31" textLength="150" lengthAdjust="spacingAndGlyphs">PEROZIN</text><text x="62" y="60" font-size="22" textLength="150" lengthAdjust="spacingAndGlyphs">&amp; MARTINS</text><text x="137" y="76" font-size="11.500" text-anchor="middle">PORTÕES E ELÉTRICA</text><text x="113" y="116" font-size="22" text-anchor="middle">${fone}</text></g></g>`;

  const desenho = () => `
  <g class="mundo">
    <g><path d="M184 110h16v260h-16zM1226 110h16v260h-16z" fill="#76503a"/><circle cx="180" cy="110" r="72" fill="#3f8f5c"/><circle cx="235" cy="85" r="60" fill="#57a86f"/><circle cx="1205" cy="105" r="66" fill="#57a86f"/><circle cx="1262" cy="122" r="54" fill="#3f8f5c"/></g>
    <path d="M330 60h720v320H330z" fill="#f3d694"/><path d="M296 62 350 8h680l54 54z" fill="#b4482f"/><path d="M296 62h788v11H296z" fill="#8c3421"/>
    <g fill="#5b8fb0" stroke="#fff" stroke-width="6"><path d="M880 88h110v50H880zM935 88v50"/><path d="M400 88h110v50H400zM455 88v50"/></g>
    <path d="M420 150h380v220H420z" fill="#4b5661"/><path d="M420 150h380v26H420z" fill="#3b4550"/><path d="M420 340h380v30H420z" fill="#68747f"/>
    <g transform="translate(610 0)">
      <path d="M-98 350h30v18h-30zM68 350h30v18h-30z" fill="#11181f"/>
      <path d="M-78 262q8-42 24-46h108q16 4 24 46z" fill="#1c56b8"/><path d="M-64 260q6-32 17-35h94q11 3 17 35z" fill="#bfe0ee"/>
      <rect x="-104" y="258" width="208" height="96" rx="20" fill="#2a6bd6"/><rect x="-48" y="292" width="96" height="22" rx="8" fill="#163f86"/>
      <rect x="-26" y="326" width="52" height="16" rx="2" fill="#fff"/><g fill="#fff6d0"><rect x="-94" y="286" width="34" height="20" rx="9"/><rect x="60" y="286" width="34" height="20" rx="9"/></g>
    </g>
    <path d="M0 370h1400v60H0z" fill="#c9cdd1"/><path d="M420 370h380l34 60H386z" fill="#b2b8be"/><path d="M0 370h1400v5H0z" fill="#929aa2"/>

    <g data-p="portao">
      <path d="M420 172h386v192H420z" fill="#262f39"/>
      <g fill="#46525f">${faixa(9, (i) => `<rect x="428" y="${179 + i * 20.3}" width="370" height="15" rx="1.500"/>`)}</g>
      <path d="M806 350h88v14h-88zM806 172h12L894 350h-14z" fill="#262f39"/>
      <g class="so-raiox"><path d="M420 289h476v8H420z" fill="#dfe5ea"/>
      <path d="${faixa(59, (i) => `M${421 + i * 8} 297h5l-1 4h-3z`)}" fill="#dfe5ea"/>
      <rect x="428" y="281" width="12" height="8" fill="#e5383b"/><rect x="880" y="281" width="12" height="8" fill="#e5383b"/></g>
      <circle cx="450" cy="364" r="7" fill="#9aa5af"/><circle cx="780" cy="364" r="7" fill="#9aa5af"/>
    </g>

    <g data-p="miolo">
      <path d="M930 350h200V262" fill="none" stroke="#ff8a1f" stroke-width="5"/>
      <rect x="1104" y="206" width="52" height="58" rx="5" fill="#eef1f3" stroke="#8e99a3" stroke-width="2"/><g fill="#29333e"><rect x="1112" y="220" width="10" height="26" rx="2"/><rect x="1125" y="220" width="10" height="26" rx="2"/><rect x="1138" y="220" width="10" height="26" rx="2"/></g><path d="M1115 224h4v8h-4zM1128 224h4v8h-4zM1141 224h4v8h-4z" fill="#ffc81a"/>
      <path d="M824 364h116v8H824z" fill="#69747e"/><path d="M832 326q0-12 12-12h74q14 0 14 14v36H832z" fill="#eef1f3"/><path d="M832 340h100v24H832z" fill="#ffc81a"/>
      <rect x="886" y="318" width="42" height="35" rx="3" fill="#29333e"/>
      <g><rect x="889" y="321" width="36" height="29" fill="#16855b"/><rect x="893" y="325" width="9" height="9" fill="#10181f"/><circle cx="910" cy="329" r="4" fill="#cdd5db"/><path d="M893 341h22v5h-22z" fill="#5fb7ff"/><rect x="917" y="325" width="5" height="12" fill="#f4f6f7"/><circle data-p="led" cx="920" cy="343" r="2" fill="#7dff9b"/></g>
      <rect x="899" y="283" width="18" height="10" rx="2" fill="#10181f"/><path d="M908 293v24" stroke="#10181f" stroke-width="3"/>
      <g transform="translate(858 314)"><g data-p="pinhao"><circle r="11" fill="#8c98a3"/>${faixa(12, (i) => `<rect x="-2" y="-15" width="4" height="6" fill="#8c98a3" transform="rotate(${i * 30})"/>`)}<circle r="4" fill="#29333e"/><circle cx="0" cy="-7.500" r="1.800" fill="#29333e"/></g></g>
      <path d="M926 316v-34" stroke="#10181f" stroke-width="2"/>
      <g fill="none" stroke="#1f78e0" stroke-width="3" stroke-linecap="round"><path d="M938 272q8 9 0 18M947 266q13 15 0 30M956 260q18 21 0 42"/></g>
      <g transform="rotate(14 1010 262)"><rect x="992" y="232" width="36" height="60" rx="11" fill="#10181f"/><circle cx="1010" cy="250" r="8" fill="#ffc81a"/><circle cx="1010" cy="272" r="6" fill="#5c6975"/></g>
    </g>

    <g data-p="muro">
      <path d="M0 158h394v212H0zM826 158h574v212H826z" fill="#d9774e"/><path d="M0 336h394v34H0zM826 336h574v34H826z" fill="#a95431"/>
      <path d="M0 148h394v13H0zM826 148h574v13H826z" fill="#f7efe2"/>
      <path d="M390 138h30v232h-30zM800 138h30v232h-30z" fill="#f7efe2"/><path d="M385 128h40v11h-40zM795 128h40v11h-40z" fill="#b4482f"/>
      ${placa}
      <rect x="318" y="206" width="50" height="30" rx="4" fill="#18212b"/><text x="343" y="228" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">214</text>
      <g fill="#3f8f5c"><circle cx="60" cy="352" r="26"/><circle cx="96" cy="358" r="20"/><circle cx="1330" cy="352" r="26"/><circle cx="1294" cy="358" r="20"/></g>
    </g>
    <path data-p="feixe" d="M420 325h380" stroke="#ff2d3f" stroke-width="2.500" stroke-dasharray="9 6" opacity="0"/>
    <g fill="#10181f"><rect x="409" y="315" width="11" height="20" rx="3"/><rect x="800" y="315" width="11" height="20" rx="3"/></g><circle cx="417" cy="325" r="2.500" fill="#ff2d3f"/><circle cx="803" cy="325" r="2.500" fill="#ff2d3f"/>
    <g data-p="bola" transform="translate(-60 372)"><g data-p="giro"><circle r="19" fill="#fff" stroke="#18212b" stroke-width="2"/><path d="M0-8 8-2 5 7h-10l-3-9z" fill="#18212b"/><path d="M0-8v-11M8-2l10-4M5 7l6 9M-5 7l-6 9M-8-2l-10-4" stroke="#18212b" stroke-width="2"/></g></g>
  </g>
  <path class="escuro" d="M-900-900h3200v2200H-900z"/>
  <g class="luzes"><circle cx="405" cy="124" r="70" fill="#ffd76a" opacity=".28"/><circle cx="815" cy="124" r="70" fill="#ffd76a" opacity=".28"/><path d="M880 88h110v50H880zM400 88h110v50H400z" fill="#ffe39a"/><g fill="#fff3c4"><circle cx="405" cy="122" r="9"/><circle cx="815" cy="122" r="9"/></g></g>
  <g data-p="anel" fill="none" stroke="#ffc81a" stroke-width="3.500"></g>`;

  window.criarCena = (svg, { camera, aoMudar = () => {}, aoParar = () => {} }) => {
    svg.innerHTML = desenho();
    const p = (n) => svg.querySelector(`[data-p=${n}]`);
    const el = Object.fromEntries(['portao', 'pinhao', 'bola', 'giro', 'feixe', 'anel'].map((n) => [n, p(n)]));
    let pos = 0, alvo = 0, bola = null, bolaEspera = false, fechaEm = 0, cam = [...camera], camAlvo = [...camera], antes = 0, quadro = 0;

    const pintar = () => {
      el.portao.setAttribute('transform', `translate(${pos * CURSO} 0)`);
      el.pinhao.setAttribute('transform', `rotate(${pos * CURSO * 4.6})`);
      el.bola.setAttribute('transform', `translate(${bola ?? -60} 372)`);
      el.giro.setAttribute('transform', `rotate(${(bola ?? 0) * 3})`);
      svg.setAttribute('viewBox', cam.join(' '));
    };
    const irAlvo = (v, aviso) => { alvo = v; aoMudar({ alvo, pos, aviso }); rodar(); };

    function passo(t) {
      const dt = Math.min((t - (antes || t)) / 1000, 0.05); antes = t;
      let vivo = false;
      if (pos !== alvo) {
        const d = Math.sign(alvo - pos) * dt / 2.4;
        pos = Math.abs(alvo - pos) <= Math.abs(d) ? alvo : pos + d;
        // No meio do teste da bola, o recado do sensor continua na tela.
        if (pos === alvo && bola === null && !fechaEm) aoMudar({ alvo, pos });
        if (pos === alvo) aoParar();
        if (pos === 1 && bolaEspera) lancar();
        vivo = true;
      }
      if (bola !== null) {
        bola += dt * 260;
        if (alvo === 0 && pos > 0 && bola > VAO[0] - 10 && bola < VAO[1]) {
          fechaEm = t + 3000;
          irAlvo(1, 'O sensor viu a bola: o portão voltou.');
        }
        if (bola > 1460) { bola = null; el.feixe.setAttribute('opacity', 0); }
        vivo = true;
      }
      if (fechaEm) { if (t > fechaEm && bola === null) { fechaEm = 0; irAlvo(0); } vivo = true; }
      if (cam.some((v, i) => Math.abs(v - camAlvo[i]) > 0.15)) { cam = cam.map((v, i) => v + (camAlvo[i] - v) * Math.min(1, dt * 5)); vivo = true; } else cam = [...camAlvo];
      pintar();
      quadro = vivo ? requestAnimationFrame(passo) : 0;
      if (!vivo) antes = 0;
    }
    function lancar() {
      bolaEspera = false; bola = 180; el.feixe.setAttribute('opacity', 1);
      irAlvo(0, 'Fechando… lá vem a bola.');
    }
    function rodar() {
      if (calmo.matches) { pos = alvo; cam = [...camAlvo]; pintar(); aoMudar({ alvo, pos }); return; }
      if (!quadro) quadro = requestAnimationFrame(passo);
    }
    pintar();

    return {
      alternar() { fechaEm = 0; bolaEspera = false; irAlvo(alvo ? 0 : 1); },
      raiox(sim) { svg.classList.toggle('raiox', sim); },
      noite(sim) { svg.classList.toggle('noite', sim); },
      camera(c) { camAlvo = [...c]; rodar(); },
      bola() {
        if (bola !== null || bolaEspera) return;
        if (calmo.matches) { irAlvo(1, 'Se algo cruza o sensor, o portão volta a abrir.'); return; }
        fechaEm = 0;
        if (pos === 1) { lancar(); return; }
        // Fechado: abre primeiro, e a bola entra quando ele começa a fechar.
        bolaEspera = true; irAlvo(1, 'Abrindo para o teste…');
      },
      foco(nome) {
        const f = FOCOS[nome];
        camAlvo = [...f.cam];
        const an = Array.isArray(f.anel[0]) ? f.anel : f.anel.length ? [f.anel] : [];
        el.anel.innerHTML = an.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" style="stroke-width:${f.cam[2] / 75}"/>`).join('');
        el.feixe.setAttribute('opacity', nome === 'sensores' ? 1 : 0);
        alvo = nome === 'instalacao' ? 1 : 0;
        rodar();
      },
    };
  };
})();
