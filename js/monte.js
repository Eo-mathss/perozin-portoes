// "Monte o seu portão": desenha conforme as escolhas e escreve a mensagem do WhatsApp.
// Nada é guardado nem enviado: a pessoa só manda se confirmar no WhatsApp.
(() => {
  const form = document.querySelector('#monte-form'), svg = document.querySelector('#planta');
  const metros = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m';
  let aberto = false;

  const escolhas = () => {
    const d = new FormData(form);
    return { tipo: d.get('tipo'), modelo: d.get('modelo'), cor: d.get('cor'), l: +d.get('largura'), a: +d.get('altura'),
      uso: d.get('uso'), tempo: +d.get('tempo'), motor: d.get('motor'), controles: +d.get('controles'), extras: d.getAll('extra'), cidade: d.get('cidade').trim() };
  };

  function folha({ modelo, cor }, w, h) {
    const cores = { Preto: ['#1f2730', '#3a4652'], Branco: ['#c9d0d6', '#fff'], Madeira: ['#6d4023', '#a9683c'], Cinza: ['#5b6670', '#8a969f'] }[cor];
    let r = `<rect width="${w}" height="${h}" fill="${modelo === 'Grade' ? 'none' : cores[0]}" stroke="${cores[0]}" stroke-width="7"/>`;
    if (modelo === 'Grade') for (let x = 14; x < w - 4; x += 14) r += `<path d="M${x} 0v${h}" stroke="${cores[0]}" stroke-width="4"/>`;
    if (modelo === 'Ripado') for (let y = 6; y < h - 8; y += 15) r += `<rect x="6" y="${y}" width="${w - 12}" height="11" fill="${cores[1]}"/>`;
    if (modelo === 'Fechado') for (let x = 6; x < w - 8; x += 22) r += `<rect x="${x}" y="6" width="${Math.min(20, w - 6 - x)}" height="${h - 12}" fill="${cores[1]}"/>`;
    return r;
  }

  function desenhar(s) {
    // A escala conta o espaço lateral do deslizante, para o portão caber aberto.
    const desl = s.tipo === 'Deslizante', e = Math.min((desl ? 500 : 420) / (s.l * (desl ? 2 : 1)), 215 / s.a, 78);
    const w = s.l * e, h = s.a * e, chao = 310, x = desl ? (600 - 2 * w) / 2 : (600 - w) / 2, y = chao - h, tem = (n) => s.extras.includes(n);
    svg.innerHTML = `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4b5661"/><path d="M${x} ${chao - 16}h${w}v16h-${w}z" fill="#68747f"/>
      ${tem('Luz de garagem') ? `<path d="M${x + w / 2} ${y}l${w * 0.42} ${h}h-${w * 0.84}z" fill="#ffe39a" opacity=".5"/>` : ''}
      <g class="folha ${desl ? 'corre' : 'sobe'}" style="--w:${w}px;transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y})">${folha(s, w, h)}</g></g>
      <path d="M-900 ${y - 12}H${x}v${h + 12}H-900zM${x + w} ${y - 12}H1500v${h + 12}H${x + w}z" fill="#d9774e" ${desl ? 'fill-opacity=".86"' : ''}/>
      <path d="M-900 ${y - 20}H${x}v10H-900zM${x + w} ${y - 20}H1500v10H${x + w}z" fill="#f7efe2"/>${desl ? '' : `<path d="M${x} ${y - 20}h${w}v20h-${w}z" fill="#f7efe2"/>`}
      <path d="M-900 ${chao}h2400v300H-900z" fill="#c9cdd1"/>
      ${desl ? `<g transform="translate(${x + w + 12} ${chao - 34})"><rect width="42" height="34" rx="6" fill="#eef1f3"/><path d="M0 17h42v17H0z" fill="#ffc81a"/><circle cx="12" cy="6" r="7" fill="#29333e"/></g>`
        : `<g transform="translate(${x + w + 8} ${y + 6})"><rect width="16" height="${h * 0.62}" rx="3" fill="#eef1f3"/><rect x="-3" y="${h * 0.62 - 6}" width="22" height="30" rx="4" fill="#ffc81a"/></g>`}
      ${tem('Sensor antiesmagamento') ? `<g fill="#10181f"><rect x="${x - 9}" y="${chao - 48}" width="9" height="16" rx="2"/><rect x="${x + w}" y="${chao - 48}" width="9" height="16" rx="2"/></g><path d="M${x} ${chao - 40}h${w}" stroke="#ff2d3f" stroke-width="2" stroke-dasharray="7 5"/>` : ''}
      ${tem('Abrir pelo celular') ? `<g transform="translate(${Math.max(8, x - 46)} ${y + 20})"><rect width="26" height="46" rx="5" fill="#10181f"/><rect x="3" y="6" width="20" height="32" fill="#7fd0ff"/><path d="M8 25a7 7 0 0 1 10 0M10.500 28.500a3 3 0 0 1 5 0" fill="none" stroke="#10181f" stroke-width="2"/></g>` : ''}
      <g stroke="#18212b" stroke-width="2"><path d="M${x} ${chao + 24}h${w}M${x} ${chao + 17}v14M${x + w} ${chao + 17}v14"/></g>
      <text x="${x + w / 2}" y="${chao + 52}" text-anchor="middle" class="medida">${metros(s.l)} x ${metros(s.a)}</text>`;
    svg.classList.toggle('aberto', aberto);
  }

  function atualizar() {
    const s = escolhas();
    for (const n of ['largura', 'altura', 'controles']) {
      const i = form.elements[n], t = n === 'controles' ? i.value : metros(+i.value);
      form.querySelector(`[data-valor=${n}]`).textContent = t; i.setAttribute('aria-valuetext', t);
      form.querySelector(`[data-menos=${n}]`).disabled = +i.value <= +i.min;
      form.querySelector(`[data-mais=${n}]`).disabled = +i.value >= +i.max;
    }
    desenhar(s);
    mensagem(s);
    document.querySelector('#monte-dica').textContent = s.tipo === 'Deslizante'
      ? `Para abrir por inteiro, ele precisa de cerca de ${metros(s.l)} livres na lateral.`
      : 'Ele sobe, então não ocupa a lateral. Só precisa de espaço livre na frente e no alto.';
  }

  function mensagem(s = escolhas()) {
    const linhas = ['Olá! Montei uma ideia de portão no site e gostaria de um orçamento:', `• Portão: ${s.tipo}, ${s.modelo.toLowerCase()}, ${s.cor.toLowerCase()}`,
      `• Tamanho: ${metros(s.l)} de largura x ${metros(s.a)} de altura`, `• Tempo para abrir: cerca de ${s.tempo} segundos`, `• Onde: ${s.uso}`, `• Situação: ${s.motor}`, `• Controles: ${s.controles}`, `• Extras: ${s.extras.join(', ') || 'nenhum'}`];
    if (s.cidade) linhas.push(`• Cidade ou bairro: ${s.cidade}`);
    document.querySelector('#monte-enviar').href = window.linkZap(linhas.join('\n'));
  }
  // O portão leva o tempo escolhido de verdade, e o cronômetro acompanha.
  const testar = document.querySelector('#monte-testar'), relogio = document.querySelector('#cronometro strong');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let quadro = 0;
  function mover(abrir) {
    cancelAnimationFrame(quadro);
    aberto = abrir;
    const tempo = escolhas().tempo, inicio = performance.now();
    svg.style.setProperty('--tempo', tempo + 's');
    svg.getBoundingClientRect(); // aplica o desenho atual antes de animar
    svg.classList.toggle('aberto', aberto);
    testar.textContent = aberto ? 'Fechar o portão' : 'Abrir o portão';
    const contar = (agora) => {
      const t = calmo.matches ? tempo : Math.min(tempo, Math.max(0, (agora - inicio) / 1000));
      relogio.textContent = t.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      if (t < tempo) quadro = requestAnimationFrame(contar);
    };
    contar(inicio);
  }
  testar.addEventListener('click', () => mover(!aberto));
  form.addEventListener('input', (e) => {
    if (e.target.name === 'tempo') { aberto = false; atualizar(); mover(true); return; }
    // Redesenhar corta a animação no meio: para o cronômetro junto.
    if (e.target.name !== 'cidade') { cancelAnimationFrame(quadro); relogio.textContent = '0,0'; atualizar(); } else mensagem();
  });
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-menos], [data-mais]');
    if (!b) return;
    const i = form.elements[b.dataset.menos || b.dataset.mais];
    b.dataset.menos ? i.stepDown() : i.stepUp();
    i.dispatchEvent(new Event('input', { bubbles: true }));
    if (b.disabled) i.focus(); // botão desativado perderia o foco do teclado
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  atualizar();
})();
