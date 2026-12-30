/* tosqueira.js - sem framework, sem build, sem vergonha */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, props) {
    var n = document.createElement(tag);
    for (var k in props || {}) {
      if (k === 'attr') for (var a in props.attr) n.setAttribute(a, props.attr[a]);
      else n[k] = props[k];
    }
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append(arguments[i]);
    return n;
  }
  function img(src, w, h, alt) { return el('img', { src: 'img/' + src, width: w, height: h, alt: alt || '' }); }

  /* localStorage pode estar bloqueado: nesse caso, vida que segue */
  function ler(chave, padrao) {
    try { var v = localStorage.getItem('hh_' + chave); return v === null ? padrao : JSON.parse(v); } catch (e) { return padrao; }
  }
  function gravar(chave, v) { try { localStorage.setItem('hh_' + chave, JSON.stringify(v)); return true; } catch (e) { return false; } }

  /* ================= data com o bug do milênio (de propósito) ================= */
  var hoje = new Date();
  var anoBugado = '19' + hoje.getYear(); // getYear() conta a partir de 1900. Clássico.
  $('data').textContent = 'Hoje é ' + hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' de ' + anoBugado;
  $('data').title = 'Bug do milênio: não corrigido';
  $('ano').textContent = anoBugado;

  /* ================= barra de status ================= */
  function status(t) { $('st-texto').textContent = t || 'Concluído'; }
  function relogio() { $('st-hora').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  relogio(); setInterval(relogio, 5000);
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) status(a.href); else if (e.target.id !== 'grafico') status();
  });

  /* ================= caixa de diálogo ================= */
  var dlg = $('dlg'), aoFechar = null;
  function abrir(o) {
    var tinha = dlg.open;
    if (!tinha) { dx = dy = 0; dlg.style.transform = ''; }
    aoFechar = o.aoFechar || null;
    $('dlg-titulo').textContent = o.titulo;
    $('dlg-icone').src = 'img/ic-' + (o.icone || 'info') + '.gif';
    $('dlg-texto').replaceChildren.apply($('dlg-texto'), [].concat(o.corpo).map(function (c) { return typeof c === 'string' ? el('p', { textContent: c }) : c; }));
    var bts = (o.botoes || [['OK']]).map(function (b) {
      return el('button', { type: 'button', className: 'bt', textContent: b[0], onclick: b[1] || fechar });
    });
    $('dlg-botoes').replaceChildren.apply($('dlg-botoes'), bts);
    if (!tinha) dlg.showModal();
    (bts[0] || $('dlg-x')).focus();
  }
  function fechar() { dlg.close(); }
  $('dlg-x').onclick = fechar;
  dlg.addEventListener('close', function () { var f = aoFechar; aoFechar = null; if (f) f(); });

  /* arrastar pela barra de título, como manda a tradição */
  var dx = 0, dy = 0;
  dlg.querySelector('.titulo').addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    var barra = this, r = dlg.getBoundingClientRect(), bx = r.left - dx, by = r.top - dy, x0 = e.clientX - dx, y0 = e.clientY - dy;
    barra.setPointerCapture(e.pointerId);
    function move(ev) {
      dx = Math.max(80 - r.width - bx, Math.min(innerWidth - 80 - bx, ev.clientX - x0));
      dy = Math.max(-by, Math.min(innerHeight - 40 - by, ev.clientY - y0));
      dlg.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    function solta() { barra.removeEventListener('pointermove', move); }
    barra.addEventListener('pointermove', move);
    barra.addEventListener('pointerup', solta, { once: true });
    barra.addEventListener('pointercancel', solta, { once: true });
  });

  /* barra de progresso de mentira; devolve uma função para cancelar */
  function progresso(ms, pronto) {
    var i = el('i'), caixa = el('div', { className: 'progresso', attr: { role: 'progressbar', 'aria-label': 'Progresso' } }, i), p = 0;
    i.style.width = '0%';
    var t = setInterval(function () {
      p = Math.min(100, p + 4 + Math.random() * 9);
      i.style.width = p + '%';
      if (p >= 100) { clearInterval(t); setTimeout(function () { if (vivo) pronto(); }, 250); }
    }, ms / 15), vivo = true;
    return { no: caixa, parar: function () { vivo = false; clearInterval(t); } };
  }

  /* ================= abas ================= */
  var ABAS = ['inicio', 'repositorios', 'visitas'];
  function trocarAba() {
    var h = location.hash.slice(1);
    if (h === 'conteudo') return;
    if (ABAS.indexOf(h) < 0) h = 'inicio';
    ABAS.forEach(function (a) { $('sec-' + a).hidden = a !== h; });
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      if (a.dataset.aba === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (h === 'inicio') desenhar(); else pararJogo();
  }

  document.querySelectorAll('.min').forEach(function (b) {
    b.onclick = function () {
      var fechou = b.closest('.janela').classList.toggle('fechada');
      b.setAttribute('aria-expanded', String(!fechou));
      if (fechou && b.closest('#contribuicoes')) pararJogo();
      desenhar();
    };
  });

  /* ================= repositórios ================= */
  function abrirRepo(r) {
    var tb = el('tbody');
    r.arquivos.forEach(function (a) {
      var nome = a[3] ? el('a', { href: a[3], target: '_blank', rel: 'noopener', textContent: a[0] }) : a[0];
      tb.append(el('tr', {}, el('td', {}, nome), el('td', { textContent: a[1] }), el('td', { textContent: a[2] })));
    });
    var tab = el('table', { className: 'arquivos' },
      el('thead', {}, el('tr', {}, el('th', { textContent: 'Nome' }), el('th', { textContent: 'Último commit' }), el('th', { textContent: 'Quando' }))), tb);
    var bts = [['Fechar']];
    if (r.executa === 'desculpa') bts.unshift(['Executar', desculpa]);
    abrir({ titulo: 'usuariohardt / ' + r.nome, icone: 'pasta', corpo: [tab, el('p', {}, el('b', { textContent: 'LEIAME: ' }), r.leiame)], botoes: bts });
  }
  var ultima = -1;
  function desculpa() {
    var n; do { n = Math.floor(Math.random() * DADOS.desculpas.length); } while (n === ultima && DADOS.desculpas.length > 1);
    ultima = n;
    abrir({ titulo: 'desculpa.exe', icone: 'aviso', corpo: ['Diga ao cliente, com firmeza:', el('p', { className: 'fala', textContent: DADOS.desculpas[n] })], botoes: [['Outra', desculpa], ['Fechar']] });
  }
  function cartao(r) {
    var a = el('a', { textContent: r.nome, href: r.link || '#' + (location.hash.slice(1) || 'inicio') });
    if (r.link) { a.target = '_blank'; a.rel = 'noopener'; }
    else { a.setAttribute('role', 'button'); a.onclick = function (e) { e.preventDefault(); abrirRepo(r); }; }
    var bola = el('i'); bola.style.background = r.cor;
    return el('li', {},
      el('div', { className: 'repo-t' }, img('ic-pasta.gif', 16, 16), a, el('span', { className: 'selo', textContent: 'Público' })),
      el('p', { textContent: r.desc }),
      el('div', { className: 'repo-i' }, el('span', {}, bola, r.lang), el('span', { textContent: '★ ' + r.estrelas.toLocaleString('pt-BR'), title: 'estrelas' }), el('span', { textContent: 'Ψ ' + r.forks, title: 'garfos (forks)' })),
      r.novo ? el('span', { className: 'repo-novo' }, img(calmo ? 'novo-parado.gif' : 'novo.gif', 62, 30, 'Novo!')) : null);
  }
  function listar(q) {
    var limpa = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
    var achados = DADOS.repos.filter(function (r) { return !q || limpa(r.nome + ' ' + r.desc + ' ' + r.lang).indexOf(limpa(q)) >= 0; });
    $('todos').replaceChildren.apply($('todos'), achados.map(cartao));
    $('resultado').textContent = !q ? '' : achados.length
      ? achados.length + (achados.length === 1 ? ' resultado' : ' resultados') + ' para "' + q + '"'
      : 'Nada encontrado para "' + q + '". Já tentou procurar no Cadê?';
  }
  $('fixados').replaceChildren.apply($('fixados'), DADOS.repos.filter(function (r) { return r.fixado; }).map(cartao));
  $('qtd-repos').textContent = DADOS.repos.length;
  listar('');
  $('busca').onsubmit = function (e) { e.preventDefault(); listar($('q').value.trim()); location.hash = 'repositorios'; };
  $('q').addEventListener('input', function () { if (!this.value) listar(''); });

  /* ================= habilidades e conquistas ================= */
  DADOS.habilidades.forEach(function (h) {
    var i = el('i'); i.style.width = h[1] + '%';
    $('habilidades').tBodies[0].append(el('tr', {},
      el('th', { textContent: h[0], scope: 'row' }),
      el('td', {}, el('div', { className: 'progresso' }, i)),
      el('td', { textContent: h[1] + '%' })));
  });
  $('conquistas').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var c = DADOS.conquistas[b.dataset.c];
    abrir({ titulo: 'Conquista desbloqueada', icone: b.dataset.c, corpo: [el('p', {}, el('b', { textContent: c[0] })), c[1]] });
  };

  /* ================= foto por conexão discada ================= */
  var foto = $('foto');
  function discar() { foto.classList.remove('carregando'); void foto.offsetWidth; foto.classList.add('carregando'); }
  discar();
  document.querySelectorAll('[name=cores]').forEach(function (r) {
    r.onchange = function () { foto.src = 'img/eu-' + r.value; discar(); };
  });
  document.querySelector('[name=cores][value="256cores.gif"]').checked = true;

  /* ================= e-mail (montado aqui para enganar robô de spam) ================= */
  var correio = 'mailto:' + ['hardt', 'lima'].join('.') + String.fromCharCode(64) + ['gmail', 'com'].join('.');
  document.querySelectorAll('#email, .email-link').forEach(function (a) { a.href = correio; });

  /* ================= botões que não deviam existir ================= */
  $('seguir').onclick = function () {
    var p = progresso(1500, function () {
      var redes = [['codigo', 'GitHub', 'https://github.com/usuariohardt'], ['xis', 'X', 'https://x.com/usuariohardt'], ['camera', 'Instagram', 'https://www.instagram.com/usuariohardt'], ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/daniel-hardt-lima-49669521/']];
      var ul = el('ul');
      redes.forEach(function (r) { ul.append(el('li', {}, img('ic-' + r[0] + '.gif', 16, 16), ' ', el('a', { href: r[2], target: '_blank', rel: 'noopener', textContent: r[1] + ' do usuariohardt' }))); });
      abrir({ titulo: 'Seguir usuariohardt', icone: 'aviso', corpo: ['Este botão é de 1999 e não conversa com rede social nenhuma. Os de verdade estão aqui:', ul], botoes: [['Fechar']] });
    });
    abrir({ titulo: 'Seguindo usuariohardt...', icone: 'info', corpo: ['Copiando seguidor para A:\\', p.no], botoes: [['Cancelar']], aoFechar: p.parar });
  };
  $('anuncio').onclick = function () {
    abrir({
      titulo: 'Você ganhou!!!', icone: 'estrela', corpo: ['Você clicou mesmo. Seu prêmio é um aperto de mão virtual, intransferível e sem valor comercial.'],
      botoes: [['Resgatar', function () { abrir({ titulo: 'Prêmio entregue', icone: 'info', corpo: ['Aperto de mão realizado com sucesso. Agora vá passar o antivírus.'] }); }], ['Fechar']]
    });
  };
  $('ram').onclick = function () {
    var p = progresso(2600, function () { abrir({ titulo: 'Download concluído', icone: 'disquete', corpo: ['640 KB de RAM instalados. Deve ser o bastante para qualquer pessoa.'] }); });
    abrir({ titulo: 'Baixando ram.zip', icone: 'disquete', corpo: ['640 KB a 5,6 KB/s. Não tire o telefone do gancho.', p.no], botoes: [['Cancelar']], aoFechar: p.parar });
  };
  var bsod = $('bsod');
  $('perigo').onclick = function () { parar(); pararJogo(); bsod.showModal(); };
  bsod.addEventListener('click', function () { bsod.close(); });
  bsod.addEventListener('keydown', function (e) { e.preventDefault(); bsod.close(); });

  /* ================= contador ================= */
  var n = (parseInt(ler('visitas', 0), 10) || 0) + 1; gravar('visitas', n);
  String(n).padStart(6, '0').split('').forEach(function (d) { $('contador').append(el('b', { textContent: d })); });
  $('contador').setAttribute('aria-label', n + ' vezes');

  /* ================= livro de visitas ================= */
  function recados() {
    var meus = ler('recados', []); if (!Array.isArray(meus)) meus = [];
    var item = function (r, i) {
      var h = el('header', {}, el('b', { textContent: r.nome }), r.de ? el('span', { textContent: 'de ' + r.de }) : null, el('time', { textContent: r.data }));
      if (i >= 0) h.append(el('button', { type: 'button', textContent: 'apagar', onclick: function () { var l = ler('recados', []); l.splice(i, 1); gravar('recados', l); recados(); } }));
      return el('li', {}, h, el('p', { textContent: r.texto }));
    };
    var nos = meus.map(item).reverse().concat(DADOS.recados.map(function (r) { return item(r, -1); }));
    $('recados').replaceChildren.apply($('recados'), nos);
  }
  recados();
  $('livro').onsubmit = function (e) {
    e.preventDefault();
    var nome = $('v-nome').value.trim(), texto = $('v-texto').value.trim();
    if (!nome || !texto) { abrir({ titulo: 'Livro de visitas', icone: 'erro', corpo: ['Recado em branco não vale. Preencha o nome e o recado.'] }); return; }
    var d = new Date(), l = ler('recados', []); if (!Array.isArray(l)) l = [];
    l.push({ nome: nome, de: $('v-de').value.trim(), texto: texto, data: d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) });
    if (!gravar('recados', l)) { abrir({ titulo: 'Livro de visitas', icone: 'erro', corpo: ['Seu navegador não deixou gravar o recado. Verifique se ele permite dados de sites e tente de novo.'] }); return; }
    this.reset(); recados();
    abrir({ titulo: 'Livro de visitas', icone: 'carta', corpo: ['Recado gravado! Obrigado pela visita e volte sempre.'] });
  };
  [':-)', ';-)', ':-P', ':-D', '\\o/', 'xD', '<3', '¬¬'].forEach(function (c) {
    $('caretas').append(el('button', { type: 'button', className: 'bt', textContent: c, onclick: function () {
      var t = $('v-texto'), i = t.selectionStart, s = (i && !/\s$/.test(t.value.slice(0, i)) ? ' ' : '') + c + ' ';
      if (t.value.length + s.length > t.maxLength) return;
      t.setRangeText(s, i, t.selectionEnd, 'end'); t.focus();
    } }));
  });

  /* ================= gráfico de contribuições: 53 semanas x 7 dias =================
     USUARIOHARDT tem 12 letras: 42 colunas de letra + 11 espaços = 53. Era o destino. */
  var LETRAS = {
    U: ['1.1', '1.1', '1.1', '1.1', '1.1', '1.1', '111'],
    S: ['.111', '1...', '1...', '.11.', '...1', '...1', '111.'],
    A: ['.11.', '1..1', '1..1', '1111', '1..1', '1..1', '1..1'],
    R: ['111.', '1..1', '1..1', '111.', '1.1.', '1..1', '1..1'],
    I: ['1', '1', '1', '1', '1', '1', '1'],
    O: ['.11.', '1..1', '1..1', '1..1', '1..1', '1..1', '.11.'],
    H: ['1..1', '1..1', '1..1', '1111', '1..1', '1..1', '1..1'],
    D: ['111.', '1..1', '1..1', '1..1', '1..1', '1..1', '111.'],
    T: ['111', '.1.', '.1.', '.1.', '.1.', '.1.', '.1.']
  };
  var COL = 53, LIN = 7, VERDES = ['#333333', '#006600', '#009900', '#00cc00', '#00ff00'];
  var mapa, cv = $('grafico'), cx = cv.getContext('2d'), passo = 11;
  function novoMapa() {
    var s = 1999, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    mapa = [];
    for (var y = 0; y < LIN; y++) { mapa.push([]); for (var x = 0; x < COL; x++) mapa[y].push(r() < 0.1 ? 1 : 0); }
    var col = 0;
    'USUARIOHARDT'.split('').forEach(function (l) {
      LETRAS[l].forEach(function (linha, y) { for (var x = 0; x < linha.length; x++) if (linha[x] === '1') mapa[y][col + x] = r() < 0.75 ? 4 : 3; });
      col += LETRAS[l][0].length + 1;
    });
  }
  function desenhar() {
    var larg = cv.parentNode.clientWidth - (innerWidth <= 560 ? 8 : 20);
    if (larg <= 0) return;
    passo = Math.max(5, Math.min(14, Math.floor(larg / COL)));
    var dpr = window.devicePixelRatio || 1, W = passo * COL - 1, H = passo * LIN - 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    for (var y = 0; y < LIN; y++) for (var x = 0; x < COL; x++) quad(x, y, VERDES[mapa[y][x]]);
    if (jogo) jogo.cobra.forEach(function (c, i) { quad(c[0], c[1], i ? (i % 2 ? '#ffff00' : '#ff9900') : '#ff33cc'); });
  }
  function quad(x, y, cor) { cx.fillStyle = cor; cx.fillRect(x * passo, y * passo, passo - 1, passo - 1); }

  cv.addEventListener('mousemove', function (e) {
    if (jogo) return;
    var r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / passo), y = Math.floor((e.clientY - r.top) / passo);
    if (x < 0 || y < 0 || x >= COL || y >= LIN) return;
    var d = new Date(); d.setDate(d.getDate() - d.getDay() - (COL - 1 - x) * 7 + y);
    var q = mapa[y][x] ? mapa[y][x] * 3 + (x + y) % 3 : 0;
    status((q ? q + (q === 1 ? ' contribuição' : ' contribuições') : 'Nenhuma contribuição') + ' em ' + d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }));
  });
  cv.addEventListener('mouseleave', function () { status(); });

  /* ================= cobrinha ================= */
  var AJUDA = 'Coma todos os commits usando ' + (matchMedia('(pointer: coarse)').matches ? 'os botões de seta.' : 'as setas do teclado.');
  var jogo = null, recorde = parseInt(ler('recorde', 0), 10) || 0;
  var DIR = { esq: [-1, 0], dir: [1, 0], cima: [0, -1], baixo: [0, 1] };
  var TECLA = { ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'cima', ArrowDown: 'baixo', a: 'esq', d: 'dir', w: 'cima', s: 'baixo' };
  function placar() {
    $('pontos').textContent = String(jogo ? jogo.pontos : 0).padStart(3, '0');
    $('recorde').textContent = String(recorde).padStart(3, '0');
  }
  function comecar() {
    pararJogo(); novoMapa();
    var total = 0;
    /* nasce no espaço entre a 1ª e a 2ª letra, onde não dá para morrer logo de cara */
    jogo = { cobra: [[3, 3], [3, 2], [3, 1]], dir: DIR.baixo, fila: [], pontos: 0, crescer: 0, total: 0, t: null };
    jogo.cobra.forEach(function (c) { mapa[c[1]][c[0]] = 0; });
    mapa.forEach(function (l) { l.forEach(function (v) { if (v) total++; }); });
    jogo.total = total;
    $('jogar').textContent = 'Parar';
    $('ajuda').textContent = 'Atravessar a parede pode. Morder o próprio rabo, não.';
    $('setas').hidden = !matchMedia('(pointer: coarse)').matches;
    placar(); desenhar(); cv.focus({ preventScroll: true });
    jogo.t = setTimeout(andar, 500);
  }
  function pararJogo() {
    if (!jogo) return;
    clearTimeout(jogo.t); jogo = null; novoMapa(); desenhar();
    $('jogar').textContent = 'Soltar a cobrinha';
    $('ajuda').textContent = AJUDA;
    $('setas').hidden = true;
  }
  function virar(nome) {
    if (!jogo) return;
    var d = DIR[nome], u = jogo.fila.length ? jogo.fila[jogo.fila.length - 1] : jogo.dir;
    if (d[0] === -u[0] && d[1] === -u[1] || d === u || jogo.fila.length > 2) return;
    jogo.fila.push(d);
  }
  function andar() {
    if (!jogo) return;
    if (jogo.fila.length) jogo.dir = jogo.fila.shift();
    var c = jogo.cobra[0], x = (c[0] + jogo.dir[0] + COL) % COL, y = (c[1] + jogo.dir[1] + LIN) % LIN;
    var corpo = jogo.crescer ? jogo.cobra : jogo.cobra.slice(0, -1);
    if (corpo.some(function (p) { return p[0] === x && p[1] === y; })) { fim(false); return; }
    jogo.cobra.unshift([x, y]);
    if (mapa[y][x]) { mapa[y][x] = 0; jogo.pontos++; if (jogo.pontos % 8 === 0) jogo.crescer++; }
    if (jogo.crescer) jogo.crescer--; else jogo.cobra.pop();
    placar(); desenhar();
    if (jogo.pontos >= jogo.total) { fim(true); return; }
    jogo.t = setTimeout(andar, Math.max(75, 150 - jogo.pontos * 0.4));
  }
  function fim(venceu) {
    var p = jogo.pontos, novo = p > recorde;
    if (novo) { recorde = p; gravar('recorde', p); }
    pararJogo(); placar();
    $('pontos').textContent = String(p).padStart(3, '0');
    abrir({
      titulo: 'cobrinha.exe', icone: venceu ? 'estrela' : 'erro',
      corpo: [venceu ? 'Você comeu um ano inteiro de commits. Zerou o GitHub, pode desligar o computador.' : 'Este programa executou uma operação ilegal e será fechado. Motivo: mordeu o próprio rabo.',
        el('p', {}, 'Commits comidos: ', el('b', { textContent: p }), novo ? ' (novo recorde!)' : ' (recorde: ' + recorde + ')')],
      botoes: [['De novo', function () { fechar(); comecar(); }], ['Fechar']]
    });
  }
  $('jogar').onclick = function () { if (jogo) { pararJogo(); placar(); } else comecar(); };
  document.addEventListener('keydown', function (e) {
    if (!jogo || dlg.open || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key === 'Escape') { pararJogo(); placar(); return; }
    var d = TECLA[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) { e.preventDefault(); virar(d); }
  });
  $('setas').addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-d]'); if (b) virar(b.dataset.d); });
  $('setas').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b && e.detail === 0) virar(b.dataset.d); });
  document.addEventListener('visibilitychange', function () {
    if (!jogo) return;
    clearTimeout(jogo.t); if (!document.hidden) jogo.t = setTimeout(andar, 600);
  });

  /* ================= "MIDI": Für Elise (Beethoven, 1810), hino do caminhão do gás ================= */
  var A = 'E5 D#5 E5 B4 D5 C5 | A4:2 - C4 E4 A4 | B4:2 - E4 G#4 B4 | C5:2 - E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4:2 - C4 E4 A4 | B4:2 - E4 C5 B4 | ';
  var Ab = '- - - - - - | A2 E3 A3 - - - | E2 E3 G#3 - - - | A2 E3 A3 - - - | - - - - - - | A2 E3 A3 - - - | E2 E3 G#3 - - - | ';
  var F1 = 'A4:3 - E5 D#5 | ', F1b = 'A2 E3 A3 - - - | ';
  var F2 = 'A4:2 - B4 C5 D5 | ', F2b = F1b;
  var B = 'E5:3 G4 F5 E5 | D5:3 F4 E5 D5 | C5:3 E4 D5 C5 | B4:2 - E4 E5 - | - E5 E6 - - D#5 | E5 - - D#5 E5 D#5 | ';
  var Bb = 'C3 G3 C4 - - - | G2 G3 B3 - - - | A2 E3 A3 - - - | E2 E3 E4 - - - | - - - - - - | - - - - - - | ';
  function partitura(s) {
    var o = [], semis = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
    s.split(/[\s|]+/).forEach(function (t) {
      if (!t) return;
      if (t === '-') { o.push(null); return; }
      var m = t.match(/^([A-G])(#?)(\d)(?::(\d))?$/), n = +(m[4] || 1);
      o.push([440 * Math.pow(2, (semis[m[1]] + (m[2] ? 1 : 0)) / 12 + (+m[3] - 4)), n]);
      while (--n > 0) o.push(null);
    });
    return o;
  }
  var dirt = partitura(A + F1 + A + F2 + B + A + F1), esqd = partitura(Ab + F1b + Ab + F2b + Bb + Ab + F1b);
  var audio = null, mestre = null, som = null, SEMI = 0.2;
  function nota(freq, quando, dur, tipo, vol) {
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(vol, quando + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, quando + dur);
    o.connect(g); g.connect(mestre); o.start(quando); o.stop(quando + dur + 0.02);
  }
  function tocar() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { abrir({ titulo: 'Tocador de MIDI', icone: 'erro', corpo: ['Placa de som não encontrada. Este navegador não tem Web Audio.'] }); return; }
    audio = audio || new AC(); audio.resume();
    mestre = audio.createGain(); mestre.gain.value = 0.5; mestre.connect(audio.destination);
    som = { i: dirt.length - 2, t: audio.currentTime + 0.1 }; /* começa pelas duas notinhas de entrada */
    som.timer = setInterval(function () {
      while (som.t < audio.currentTime + 1.2) {
        var r = dirt[som.i], l = esqd[som.i];
        if (r) nota(r[0], som.t, SEMI * r[1] + 0.25, 'square', 0.10);
        if (l) nota(l[0], som.t, SEMI * l[1] + 0.35, 'triangle', 0.26);
        som.t += SEMI; som.i = (som.i + 1) % dirt.length;
      }
      var k = Math.floor(Date.now() / 250) % 8;
      $('notas').textContent = '♪ ♫ ♪ ♫ ♪ ♫ ♪ ♫'.slice(0, 2 * k + 1);
    }, 200);
    $('tocar').textContent = '■ Parar'; $('tocar').setAttribute('aria-pressed', 'true');
  }
  function parar() {
    if (!som) return;
    clearInterval(som.timer); som = null; mestre.disconnect();
    $('notas').textContent = 'parado'; $('tocar').textContent = '► Tocar'; $('tocar').setAttribute('aria-pressed', 'false');
  }
  $('tocar').onclick = function () { if (som) parar(); else tocar(); };

  /* ================= estrelinhas no mouse ================= */
  var chk = $('estrelinhas'), CORES = ['#ffff00', '#ff33cc', '#00ffff', '#ffffff', '#00ff00'], ult = 0;
  chk.checked = ler('estrelinhas', !calmo);
  chk.onchange = function () { gravar('estrelinhas', chk.checked); };
  document.addEventListener('pointermove', function (e) {
    if (!chk.checked || e.pointerType !== 'mouse' || dlg.open || bsod.open || e.timeStamp - ult < 45) return;
    ult = e.timeStamp;
    var p = el('span', { className: 'poeira' });
    p.style.cssText = 'left:' + (e.clientX + 6 + Math.random() * 12) + 'px;top:' + (e.clientY + 8 + Math.random() * 12) + 'px;color:' + CORES[Math.floor(Math.random() * CORES.length)];
    p.addEventListener('animationend', function () { p.remove(); });
    document.body.append(p);
  }, { passive: true });

  /* ================= letreiro e título que anda ================= */
  var mq = $('letreiro');
  if (calmo) mq.replaceWith(el('div', { className: 'letreiro-parado', textContent: 'Bem-vindo à home page do usuariohardt! Não esqueça de assinar o livro de visitas.' }));
  mq.addEventListener('mouseenter', function () { if (mq.stop) mq.stop(); });
  mq.addEventListener('mouseleave', function () { if (mq.start && !calmo) mq.start(); });
  if (!calmo) {
    var tit = document.title + '  ';
    setInterval(function () { tit = tit.slice(1) + tit[0]; document.title = tit; }, 450);
  }

  novoMapa(); placar(); $('ajuda').textContent = AJUDA;
  addEventListener('hashchange', trocarAba); addEventListener('resize', desenhar);
  trocarAba();
})();
