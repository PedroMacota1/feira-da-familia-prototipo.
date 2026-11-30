/* Feira da Família – protótipo 2ª IA. Sem bibliotecas externas. */
(function () {
  'use strict';

  // ---- menu do celular ----
  var botao = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (botao && menu) {
    botao.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      botao.setAttribute('aria-expanded', String(aberto));
      botao.setAttribute('aria-label', aberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    });
    menu.addEventListener('click', function (ev) {
      if (ev.target.closest('a')) { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---- medição de engajamento (KPIs do plano) ----
  // Cada clique em elemento com data-evento vira um evento no dataLayer,
  // pronto para o Google Analytics 4 / Vercel Analytics quando forem ativados.
  window.dataLayer = window.dataLayer || [];
  var params = new URLSearchParams(location.search);
  var origem = params.get('utm_source') || '';
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-evento]');
    if (!el) return;
    window.dataLayer.push({
      event: el.getAttribute('data-evento'),
      barraca: el.getAttribute('data-barraca') || '',
      pagina: location.pathname,
      origem: origem
    });
  });
  if (origem) window.dataLayer.push({ event: 'visita_campanha', origem: origem, campanha: params.get('utm_campaign') || '' });

  // ---- busca e filtros (lista de feirantes e mapa) ----
  function semAcento(t) {
    return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var busca = document.getElementById('busca');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#lista .card'));
  var barracasMapa = Array.prototype.slice.call(document.querySelectorAll('#mapa-grade .barraca'));
  var vazio = document.getElementById('vazio');
  var contador = document.getElementById('contador');
  var filtro = 'todas';

  function aplicar() {
    var termos = busca ? semAcento(busca.value.trim()).split(/\s+/).filter(Boolean) : [];
    var visiveis = 0;
    cards.forEach(function (c) {
      var okCat = filtro === 'todas' || c.getAttribute('data-cat') === filtro;
      var texto = c.getAttribute('data-busca');
      // busca por nome, produto, descrição, categoria ou código (apont. 6)
      var okBusca = termos.every(function (t) { return texto.indexOf(t) !== -1; });
      var mostra = okCat && okBusca;
      c.hidden = !mostra;
      if (mostra) visiveis++;
    });
    barracasMapa.forEach(function (b) {
      b.classList.toggle('apagada', filtro !== 'todas' && b.getAttribute('data-cat') !== filtro);
    });
    if (contador) contador.textContent = visiveis + (visiveis === 1 ? ' barraca' : ' barracas');
    if (vazio) vazio.hidden = visiveis !== 0;
  }

  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      filtro = ch.getAttribute('data-filtro');
      chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === ch)); });
      aplicar();
      window.dataLayer.push({ event: 'filtro_categoria', categoria: filtro });
    });
  });
  if (busca) {
    var espera;
    busca.addEventListener('input', function () {
      aplicar();
      clearTimeout(espera);
      espera = setTimeout(function () {
        if (busca.value.trim()) window.dataLayer.push({ event: 'busca', termo: semAcento(busca.value.trim()) });
      }, 800);
    });
  }
  var limpar = document.getElementById('limpar');
  if (limpar) limpar.addEventListener('click', function () {
    busca.value = ''; filtro = 'todas';
    chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-filtro') === 'todas')); });
    aplicar(); busca.focus();
  });

  // filtro vindo dos atalhos da página inicial (/feirantes/?categoria=bebidas)
  var catInicial = params.get('categoria');
  if (catInicial) {
    var alvo = chips.filter(function (c) { return c.getAttribute('data-filtro') === catInicial; })[0];
    if (alvo) alvo.click();
  }
})();
