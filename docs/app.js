(function () {
  var d = document;
  d.documentElement.classList.add('js');

  // tabs: Persona fisica / Azienda (also reachable with #azienda in the URL)
  var tabs = [].slice.call(d.querySelectorAll('.tab'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      d.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); }
    });
  });
  if (/azienda/.test(location.hash)) select(d.getElementById('tab-azienda'));

  // forms: saved in the MIA platform database (Supabase, EU), documents in its private bucket,
  // then the notifica-cliente function emails Job Academy and the client. ?ref=CODICE links the request to an agent.
  var SB_URL = 'https://mleimczuxvwhtaqqkhtx.supabase.co', SB_KEY = 'sb_publishable_O57uzctaqRvVMpQEMXEWQg_PSzAdKET';
  var db = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } }) : null;
  // modulo completo: domande di prefattibilità e lista documenti, diversa per impresa da aprire e già aperta
  function montaModuli() {
    d.querySelectorAll('[data-form]').forEach(function (f) {
      var box = f.querySelector('[data-jam-box]'), imp = f.querySelector('[data-impresa]');
      if (box && window.JAModulo) JAModulo.monta(box, imp ? imp.dataset.impresa : 'startup');
    });
  }
  if (window.JAModulo) { montaModuli(); JAModulo.caricaLista(db).then(montaModuli); }
  var ref = (new URLSearchParams(location.search).get('ref') || '').toUpperCase();
  var MAX = 10 * 1024 * 1024, OK = /\.(pdf|jpe?g|png)$/i;
  var FALLBACK = ' Se il problema continua scrivici su WhatsApp al +39 350 159 1719 o a info@jobacademyilma.com.';
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function errMsg(e) {
    var m = (e && (e.message || e.error_description)) || '';
    if (/fetch|network|load failed/i.test(m)) return 'Connessione non riuscita. Controlla la rete e riprova.' + FALLBACK;
    if (/obbligatori|consenso|non valido/i.test(m)) return m + '.';
    return 'Invio non riuscito. Riprova tra qualche istante.' + FALLBACK;
  }
  d.querySelectorAll('[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = f.querySelector('.err'), b = f.querySelector('button[type=submit]'), label = b.textContent, files = [], bad = '', big = '';
      if (!f.checkValidity()) { err.textContent = 'Compila i campi obbligatori e dai il consenso privacy.'; f.reportValidity(); return; }
      var box = f.querySelector('[data-jam-box]'), jam = box && window.JAModulo ? JAModulo.raccogli(box) : null;
      var jerr = box && window.JAModulo ? JAModulo.valida(box) : '';
      if (jerr) { err.textContent = jerr; return; }
      if (jam) files = JAModulo.perUpload(jam.files);
      if (!db) { err.textContent = 'Il modulo non si è caricato del tutto. Ricarica la pagina e riprova.' + FALLBACK; return; }
      err.textContent = ''; b.disabled = true; b.textContent = 'Invio in corso…';
      var v = function (n) { var el = f.elements[n]; return el ? String(el.value || '').trim() : ''; };
      var chk = function (n) { var el = f.elements[n]; return !!(el && el.checked); };
      var tipo = f.querySelector('[data-tipo]').dataset.tipo, folder = uid(), failed = [], completa = '';
      uploadDocs(db, folder, files, function (n, tot) { b.textContent = 'Carico il documento ' + n + ' di ' + tot + '…'; }).then(function (up) {
        failed = up.failed; var paths = up.paths;
        b.textContent = 'Invio in corso…';
        return db.rpc('submit_client', { p: {
          t: tipo, ref: ref,
          nome: v('Nome'), cognome: v('Cognome'), codice_fiscale: v('Codice fiscale').toUpperCase(),
          ragione_sociale: v('Ragione sociale'), partita_iva: v('Partita IVA'), forma_giuridica: v('Forma giuridica'),
          amministratore: v('Amministratore'), telefono: v('Telefono'), email: v('email'), importo: v('Importo di interesse (EUR)'),
          attivita: jam ? [jam.richiesta.settore, jam.dati.relazione && jam.dati.relazione.finalita].filter(Boolean).join(' · ') : '', documenti: paths,
          impresa: jam ? jam.impresa : '', richiesta: jam ? Object.assign({ fonte_modulo: 'sito-microcredito' }, jam.richiesta) : {},
          dati: jam ? Object.assign({}, jam.dati, { relazione: Object.assign({ importo: v('Importo di interesse (EUR)') }, jam.dati.relazione || {}) }) : {},
          voci: jam ? JAModulo.voci(files, paths) : [], non_serve: jam ? jam.non_serve : [],
          consenso_finanziari: !!(jam && jam.consenso_fin), versione_informativa: window.JAModulo ? JAModulo.VERSIONE_INFORMATIVA : '',
          amici_previsti: '0', amico: '', presentato_da: '',
          consenso_privacy: chk('Consenso trattamento dati (obbligatorio)') ? 'true' : 'false',
          consenso_inoltro: chk("Consenso inoltro all'ente erogatore (facoltativo)"),
          versione_privacy: 'microcredito 2026-12-01'
        } });
      }).then(function (r) {
        if (r.error) throw r.error;
        var id = r.data && typeof r.data === 'object' ? r.data.id : r.data;
        completa = r.data && r.data.completa || '';
        // the request is saved: an email failure must not stop the thank-you page
        return db.functions.invoke('notifica-cliente', { body: { id: id } }).catch(function () {});
      }).then(function () {
        var q = []; if (failed.length) q.push('mancanti=' + encodeURIComponent(failed.join(', '))); if (completa) q.push('completa=' + encodeURIComponent(completa));
        location.href = 'grazie.html' + (q.length ? '?' + q.join('&') : '');
      }).catch(function (e2) {
        if (window.console) console.error(e2);
        err.textContent = errMsg(e2); b.disabled = false; b.textContent = label;
      });
    });
  });

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function onVisible(el, fn, margin) {
    if (!hasIO) return fn();
    var o = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { fn(); o.disconnect(); } }); }, { rootMargin: margin || '0px 0px -10% 0px' });
    o.observe(el);
  }

  // titles: split into words that rise one after another
  if (!reduce) d.querySelectorAll('.hero h1, main h2').forEach(function (h) {
    var i = 0;
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w" aria-hidden="true"><span style="--i:' + (i++) + '">' + w + '</span></span>'; }).join(' ');
    h.classList.add('split');
    if (h.closest('.hero')) requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('in'); }); });
    else onVisible(h, function () { h.classList.add('in'); });
  });

  // staggered reveal: siblings enter one after another
  var els = d.querySelectorAll('.reveal');
  els.forEach(function (el) {
    var sibs = [].filter.call(el.parentNode.children, function (c) { return c.classList.contains('reveal'); });
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 90 + 'ms');
  });
  if (hasIO) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  // numbers count up when they come into view (the HTML keeps the final value for crawlers)
  if (!reduce) d.querySelectorAll('.num b').forEach(function (b) {
    var txt = b.textContent, m = txt.match(/[\d.]+/);
    if (!m) return;
    var target = parseInt(m[0].replace(/\./g, ''), 10), pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length);
    var fmt = function (n) { return pre + (m[0].indexOf('.') >= 0 ? n.toLocaleString('it-IT') : n) + post; };
    b.textContent = fmt(0);
    onVisible(b, function () {
      var t0 = performance.now(), dur = 1400;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        b.textContent = p < 1 ? fmt(Math.round(target * e)) : txt;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  });

  // scroll-linked: hero recedes, nav gets a shadow, steps line fills
  var nav = d.querySelector('.nav'), hero = d.querySelector('.hero'), heroIn = hero && hero.querySelector('.wrap');
  var steps = d.querySelector('.steps'), stepEls = steps ? [].slice.call(steps.querySelectorAll('.step')) : [];
  if (steps) { var line = d.createElement('div'); line.className = 'steps-line'; line.innerHTML = '<i></i>'; steps.prepend(line); }
  // marquee: duplicate the regions so the loop is seamless
  d.querySelectorAll('.track').forEach(function (t) { t.innerHTML += t.innerHTML; });

  // service cards: illustrations animate in; cards behind the stack shrink a little
  var cards = [].slice.call(d.querySelectorAll('.scard'));
  cards.forEach(function (c) { onVisible(c, function () { c.classList.add('in'); }, '0px 0px -20% 0px'); });

  // hero phone follows the pointer (desktop only)
  var phone = d.querySelector('[data-tilt]');
  if (phone && !reduce && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty('--ry', (x * 16 - 6).toFixed(1) + 'deg');
      phone.style.setProperty('--rx', (-y * 10 + 3).toFixed(1) + 'deg');
    });
    hero.addEventListener('pointerleave', function () { phone.style.removeProperty('--ry'); phone.style.removeProperty('--rx'); });
  }

  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    // on one-column layouts the phone sits low in the hero: no fade there, or it would be faded when reached
    if (!reduce && heroIn && innerWidth <= 960) { heroIn.style.transform = ''; heroIn.style.opacity = ''; }
    else if (!reduce && heroIn) {
      var p = Math.min(1, y / hero.offsetHeight);
      heroIn.style.transform = 'translate3d(0,' + (p * 80).toFixed(1) + 'px,0) scale(' + (1 - p * 0.06).toFixed(3) + ')';
      heroIn.style.opacity = (1 - p * 0.9).toFixed(3);
    }
    if (!reduce) cards.forEach(function (c, i) {
      var next = cards[i + 1];
      if (!next) return;
      var top = c.getBoundingClientRect().top, nt = next.getBoundingClientRect().top;
      var p = Math.max(0, Math.min(1, 1 - (nt - top) / c.offsetHeight));
      c.style.transform = 'scale(' + (1 - p * 0.06).toFixed(3) + ')';
      c.style.filter = 'brightness(' + (1 - p * 0.25).toFixed(3) + ')';
    });
    if (steps) {
      var r = steps.getBoundingClientRect();
      var prog = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height + vh * 0.25)));
      steps.style.setProperty('--p', prog.toFixed(3));
      stepEls.forEach(function (s, i) { s.classList.toggle('on', prog >= i / Math.max(1, stepEls.length - 1) - 0.02); });
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
