// Modulo completo Job Academy: domande di prefattibilità e documenti della lista ufficiale (tabella ja_checklist).
// Usato dal sito microcredito.jobacademysrl.com, da richiesta.html (link degli agenti) e da completa.html (link per completare).
// La lista arriva dal database (ja_checklist_pubblica); se la rete non risponde si usa la copia qui sotto.
(function () {
  var VERSIONE_INFORMATIVA = 'fascicolo-2026-11b';
  var INFORMATIVA = 'https://agenti.jobacademysrl.com/privacy-richiesta.html';
  var CHI = { cliente: 'Lo prepari tu', commercialista: 'Te lo prepara il commercialista', agente: 'Lo prepara il consulente con te' };
  // copia di riserva della lista (2 dicembre 2026)
  var LISTA = [
    ['carta-identita', 'A', 'Identità', "Carta d'identità", "Fronte e retro, in corso di validità. Una per il legale rappresentante e una per ogni socio.", 'file', 1, 0, 'cliente', 'tutti'],
    ['tessera-sanitaria', 'A', 'Identità', 'Tessera sanitaria', 'Fronte e retro. Una per il legale rappresentante e una per ogni socio.', 'file', 1, 0, 'cliente', 'tutti'],
    ['visura-camerale', 'B', 'Impresa', 'Visura camerale', 'Aggiornata, non più vecchia di 3 mesi.', 'file', 0, 0, 'commercialista', 'costituita'],
    ['sede', 'B', 'Impresa', "Contratto d'affitto o visura catastale della sede", 'Contratto registrato se in affitto, visura catastale se di proprietà.', 'file', 0, 0, 'cliente', 'costituita'],
    ['durc', 'B', 'Impresa', 'DURC', 'In corso di validità.', 'file', 0, 0, 'commercialista', 'costituita'],
    ['uniemens', 'B', 'Impresa', 'Uniemens degli ultimi 6 mesi', "Solo se l'impresa ha dipendenti: altrimenti segna «non serve».", 'file', 0, 1, 'commercialista', 'costituita'],
    ['modelli-unico', 'C', 'Fiscale', 'Ultimi 3 Modelli Unico con ricevuta di presentazione', 'Tre anni, ciascuno con la ricevuta telematica.', 'file', 0, 0, 'commercialista', 'costituita'],
    ['provvisorio', 'C', 'Fiscale', 'Bilancio provvisorio al 31/12/2025', 'Firmato dal commercialista.', 'file', 0, 0, 'commercialista', 'costituita'],
    ['bozza-trimestre', 'C', 'Fiscale', 'Bozza della situazione al II trimestre 2026', "Situazione economica dell'anno in corso.", 'file', 0, 0, 'commercialista', 'costituita'],
    ['estratti-conto', 'D', 'Banche', 'Estratti conto degli ultimi 6 mesi con i saldi', "Tutti i conti intestati all'impresa. Se l'impresa è da aprire: i conti personali del richiedente.", 'file', 0, 0, 'cliente', 'tutti'],
    ['centrale-rischi', 'D', 'Banche', 'Centrale Rischi degli ultimi 36 mesi', "Si chiede gratis alla Banca d'Italia. Se l'impresa è da aprire: quella personale del richiedente.", 'file', 0, 0, 'cliente', 'tutti'],
    ['affidamenti', 'D', 'Banche', 'Elenco degli affidamenti in corso', '', 'dati', 0, 0, 'cliente', 'tutti'],
    ['relazione-richiesta', 'E', 'Progetto', 'Relazione sulla richiesta', '', 'dati', 0, 0, 'agente', 'tutti'],
    ['presentazione-aziendale', 'E', 'Progetto', 'Relazione di presentazione aziendale', "Chi è l'impresa, cosa fa, a chi vende, com'è andata finora. Se l'impresa è da aprire: l'idea, il mercato, i primi clienti.", 'file', 0, 0, 'agente', 'tutti'],
    ['preventivi', 'E', 'Progetto', 'Preventivi delle spese', "Per le spese da finanziare: intestati all'impresa, o al richiedente se l'impresa è da aprire.", 'file', 0, 0, 'cliente', 'tutti'],
    ['cv', 'F', 'Competenze e garanzie', 'Curriculum vitae', "Studi ed esperienze di lavoro: servono a capire se le competenze sono adatte all'idea d'impresa.", 'file', 1, 0, 'cliente', 'startup'],
    ['certificazioni', 'F', 'Competenze e garanzie', "Abilitazioni e certificazioni per l'attività", "Quelle obbligatorie per aprire, da avere prima della richiesta: per esempio REC/SAB per bar e ristorazione, HACCP, patentini, iscrizione ad albi o ruoli.", 'file', 0, 1, 'cliente', 'tutti'],
    ['garante', 'F', 'Competenze e garanzie', 'Garante', '', 'dati', 0, 0, 'cliente', 'tutti'],
    ['contatti', 'G', 'Contatti', 'Email, telefono e PEC', '', 'dati', 0, 0, 'cliente', 'tutti']
  ].map(function (r) { return { codice: r[0], sezione: r[1], sezione_titolo: r[2], titolo: r[3], dettaglio: r[4], tipo: r[5], per_persona: !!r[6], puo_non_servire: !!r[7], chi: r[8], ambito: r[9] }; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var CSS = '.jam{display:grid;gap:22px}.jam fieldset{display:grid;gap:14px}.jam-nota{margin:0;font-size:14px;line-height:1.5;opacity:.8;font-weight:400}' +
    '.jam-scelte{display:grid;gap:8px}.jam-scelta{display:flex!important;gap:12px;align-items:flex-start;border:1.5px solid #d9d9dc;border-radius:14px;padding:12px 14px;cursor:pointer;font-weight:500;background:#fff}' +
    '.jam-scelta input{width:20px;height:20px;margin:2px 0 0!important;flex:none;display:inline-block!important}.jam-scelta small{display:block;font-weight:400;font-size:13.5px;opacity:.75;margin-top:2px}' +
    '.jam-scelta:has(input:checked){border-color:#2f6fe8;box-shadow:0 0 0 1px #2f6fe8 inset}' +
    '.jam-sez{margin:6px 0 0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.7;font-weight:600}' +
    '.jam-doc{border:1.5px dashed #d9d9dc;border-radius:16px;padding:14px;background:#fff;display:grid;gap:6px}' +
    '.jam-doc b{font-size:15.5px;line-height:1.35}.jam-doc small{font-size:13.5px;line-height:1.45;opacity:.78}.jam-doc input[type=file]{font:400 14px inherit;width:100%;margin-top:4px}' +
    '.jam-doc .jam-ns{display:flex;gap:8px;align-items:center;font-size:14px;font-weight:400;margin-top:2px}.jam-doc .jam-ns input{width:18px;height:18px;margin:0}' +
    '.jam-doc.fatto{border-style:solid;border-color:#9fd3a8;background:#f4fbf5}.jam-doc.rifare{border-style:solid;border-color:#e8a1a1;background:#fff6f6}' +
    '.jam-pill{display:inline-block;font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;background:#eef1f6;margin-right:6px;vertical-align:1px}' +
    '.jam-pill.ok{background:#dff3e3;color:#17652c}.jam-pill.ko{background:#fde3e3;color:#9b1c1c}.jam-pill.no{background:#eceef2;color:#555}' +
    '.jam-chi{font-weight:600;opacity:.9}.jam-fin{border-radius:16px;background:#f2f6ff;padding:14px 16px;display:grid;gap:8px}.jam-fin p{margin:0;font-size:14px;line-height:1.5}' +
    '.jam-fin a{text-decoration:underline}.jam [hidden]{display:none!important}';

  function stile() { if (document.getElementById('jam-css')) return; var s = document.createElement('style'); s.id = 'jam-css'; s.textContent = CSS; document.head.appendChild(s); }

  var lista = LISTA, caricata = null;
  // chiede la lista aggiornata una volta sola; risolve sempre
  function caricaLista(db) {
    if (caricata) return caricata;
    caricata = (db ? Promise.resolve(db.rpc('ja_checklist_pubblica')).then(function (r) {
      if (r && !r.error && r.data && r.data.length) lista = r.data;
    }).catch(function () {}) : Promise.resolve());
    return caricata;
  }
  function vociPer(ambito) { return lista.filter(function (v) { return v.ambito === 'tutti' || v.ambito === ambito; }); }

  function scelta(nome, val, titolo, sotto, req, checked) {
    return '<label class="jam-scelta"><input type="radio" data-jam="' + nome + '" name="jam-' + nome + '-' + uid + '" value="' + val + '"' + (req ? ' required' : '') + (checked ? ' checked' : '') + '><span>' + titolo + (sotto ? '<small>' + sotto + '</small>' : '') + '</span></label>';
  }
  var uid = 0;

  function bloccoDoc(v, persona, doc, chiusa) {
    var st = doc && doc.stato, cls = st === 'da_rifare' ? 'rifare' : st ? 'fatto' : '';
    var pill = st === 'caricato' ? '<span class="jam-pill ok">Ricevuto</span>' : st === 'ok' ? '<span class="jam-pill ok">Approvato</span>' : st === 'non_serve' ? '<span class="jam-pill no">Non serve</span>' : st === 'da_rifare' ? '<span class="jam-pill ko">Da rifare</span>' : '';
    var puo = !chiusa || st === 'da_rifare';
    return '<div class="jam-doc ' + cls + '"><b>' + pill + esc(v.titolo) + (persona && persona.nome ? ' · ' + esc(persona.nome) : '') + '</b>' +
      '<small>' + (doc && doc.nota && st === 'da_rifare' ? '<b>' + esc(doc.nota) + '</b> · ' : '') + esc(v.dettaglio || '') + (CHI[v.chi] ? ' <span class="jam-chi">' + CHI[v.chi] + '.</span>' : '') + '</small>' +
      (puo ? '<input type="file" data-jam-doc="' + esc(v.codice) + '" data-jam-persona="' + esc(persona ? persona.chiave : 'lr') + '" accept=".pdf,.jpg,.jpeg,.png" multiple aria-label="' + esc(v.titolo) + '">' : '') +
      (v.puo_non_servire && !st && puo ? '<label class="jam-ns"><input type="checkbox" data-jam-ns="' + esc(v.codice) + '"> Non serve per me</label>' : '') + '</div>';
  }

  // elenco documenti, raggruppato per sezione. stato (facoltativo): { persone, voci con documenti, inviata }
  function htmlDocumenti(ambito, stato) {
    var voci = stato ? stato.voci : vociPer(ambito), sez = '', out = '';
    var persone = stato && stato.persone && stato.persone.length ? stato.persone : [{ chiave: 'lr', nome: '' }];
    voci.forEach(function (v) {
      if (v.tipo !== 'file') return;
      if (v.sezione_titolo !== sez) { sez = v.sezione_titolo; out += '<p class="jam-sez">' + esc(sez) + '</p>'; }
      (v.per_persona ? persone : [{ chiave: 'lr', nome: '' }]).forEach(function (pe) {
        var doc = stato ? (v.documenti || []).filter(function (d) { return d.persona === pe.chiave; })[0] : null;
        out += bloccoDoc(v, v.per_persona && persone.length > 1 ? pe : null, doc, stato && stato.inviata);
      });
    });
    return out;
  }

  function htmlDomande(ambito, d, completa) {
    d = d || {}; uid++;
    var dati = d.dati || {}, rel = dati.relazione || {}, gar = dati.garante || {}, ric = d.richiesta || {}, aff = dati.affidamenti || {};
    var nuova = ambito === 'startup';
    var req = completa ? '' : ' required';
    if (completa) return '<fieldset><legend>La richiesta</legend>' +
      '<label class="f">A cosa servono i soldi?<textarea data-jam="finalita" rows="3" placeholder="Cosa compri: macchinari, arredi, merce, lavori nel locale…">' + esc(rel.finalita || '') + '</textarea></label>' +
      '<label class="f">Cosa vuoi ottenere?<textarea data-jam="obiettivi" rows="2" placeholder="es. aprire entro marzo, assumere una persona, aumentare le vendite">' + esc(rel.obiettivi || '') + '</textarea></label>' +
      (nuova ? '' : '<label class="f">PEC dell\'impresa<input type="email" data-jam="pec" autocomplete="off" value="' + esc((dati.contatti || {}).pec || '') + '"></label>') +
      '<label class="f">Hai prestiti, fidi o finanziamenti in corso?<select data-jam="debiti"><option value="">Scegli…</option><option value="no"' + (aff.nessuno ? ' selected' : '') + '>No</option><option value="si"' + (aff.righe && aff.righe.length ? ' selected' : '') + '>Sì</option></select></label>' +
      '<label class="f" data-jam-se="debiti">Quali? Banca o finanziaria, rata al mese, quanti mesi mancano<textarea data-jam="debiti_testo" rows="2">' + esc(aff.righe ? aff.righe.map(function (r) { return [r.istituto, r.rata, r.durata].filter(Boolean).join(' · '); }).join('\n') : '') + '</textarea></label>' +
      '</fieldset><fieldset><legend>Garante</legend><div class="jam-scelte">' +
        scelta('garante', 'nessuno', 'Nessun garante', '', false, gar.tipo === 'nessuno') +
        scelta('garante', 'morale', 'Garante morale', 'Una persona che garantisce per te anche senza reddito, di solito un familiare.', false, gar.tipo === 'morale') +
        scelta('garante', 'reale', 'Garanzia reale', 'Una persona con immobili o redditi che può garantire il prestito.', false, gar.tipo === 'reale') +
      '</div><label class="f" data-jam-se="garante">Chi è?<input type="text" data-jam="garante_chi" maxlength="160" value="' + esc(gar.chi || '') + '"></label></fieldset>';
    return '<fieldset><legend>Il progetto</legend>' +
      '<label class="f">' + (nuova ? "Che attività vuoi aprire?" : "Che attività fa l'impresa?") + '<input type="text" data-jam="settore" maxlength="160" placeholder="' + (nuova ? 'es. bar con cucina, parrucchiera, ditta edile' : 'es. ristorante, negozio di abbigliamento') + '" value="' + esc(ric.settore || '') + '" required></label>' +
      '<label class="f">A cosa servono i soldi?<textarea data-jam="finalita" rows="3" placeholder="Cosa compri: macchinari, arredi, merce, lavori nel locale…" required>' + esc(rel.finalita || '') + '</textarea></label>' +
      '<label class="f">Cosa vuoi ottenere? <span class="muted opt">(facoltativo)</span><textarea data-jam="obiettivi" rows="2" placeholder="es. aprire entro marzo, assumere una persona, aumentare le vendite">' + esc(rel.obiettivi || '') + '</textarea></label>' +
      (nuova ? '' : '<label class="f">PEC dell\'impresa <span class="muted opt">(se ce l\'hai)</span><input type="email" data-jam="pec" autocomplete="off" value="' + esc((dati.contatti || {}).pec || '') + '"></label>') +
      '</fieldset>' +
      '<fieldset><legend>Competenze e requisiti</legend>' +
      '<label class="f">' + (nuova ? 'Hai esperienza nel settore (lavoro o studi)?' : 'Da quanto lavori in questo settore?') + '<select data-jam="esperienza" required><option value="">Scegli…</option>' +
        [['piu2', 'Sì, più di 2 anni'], ['meno2', 'Sì, meno di 2 anni'], ['studi', 'Solo studi o corsi'], ['nessuna', 'Nessuna esperienza']].map(function (o) { return '<option value="' + o[0] + '"' + (ric.esperienza === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      (nuova ? '<p class="jam-nota">Allega il tuo curriculum nei documenti qui sotto: serve a capire se le tue competenze sono adatte all\'idea.</p>' : '') +
      '<label class="f">L\'attività richiede abilitazioni o certificazioni obbligatorie? <small class="jam-nota" style="display:block">Per esempio REC/SAB per bar e ristorazione, HACCP, patentini, iscrizione ad albi. Vanno ottenute prima della richiesta.</small><select data-jam="abilitazioni" required><option value="">Scegli…</option>' +
        [['no', 'No, non servono'], ['ho', 'Sì, e le ho già'], ['manca', 'Sì, ma non le ho ancora'], ['nonso', 'Non lo so']].map(function (o) { return '<option value="' + o[0] + '"' + (ric.abilitazioni === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="f" data-jam-se="abilitazioni">Quali? <input type="text" data-jam="abilitazioni_testo" maxlength="200" placeholder="es. REC/SAB, HACCP" value="' + esc(ric.abilitazioni_testo || '') + '"></label>' +
      '<label class="f">Hai prestiti, fidi o finanziamenti in corso?<select data-jam="debiti" required><option value="">Scegli…</option><option value="no"' + (aff.nessuno ? ' selected' : '') + '>No</option><option value="si"' + (aff.righe && aff.righe.length ? ' selected' : '') + '>Sì</option></select></label>' +
      '<label class="f" data-jam-se="debiti">Quali? Banca o finanziaria, rata al mese, quanti mesi mancano<textarea data-jam="debiti_testo" rows="2">' + esc(aff.righe && aff.righe[0] ? aff.righe.map(function (r) { return [r.istituto, r.rata, r.durata].filter(Boolean).join(' · '); }).join('\n') : '') + '</textarea></label>' +
      '</fieldset>' +
      '<fieldset><legend>Garante</legend><p class="jam-nota">Molti enti chiedono un garante. Non è obbligatorio averlo, ma è importante saperlo subito.</p><div class="jam-scelte">' +
        scelta('garante', 'nessuno', 'Nessun garante', '', true, gar.tipo === 'nessuno') +
        scelta('garante', 'morale', 'Garante morale', 'Una persona che garantisce per te anche senza reddito, di solito un familiare.', true, gar.tipo === 'morale') +
        scelta('garante', 'reale', 'Garanzia reale', 'Una persona con immobili o redditi che può garantire il prestito.', true, gar.tipo === 'reale') +
      '</div><label class="f" data-jam-se="garante">Chi è? <span class="muted opt">(es. mia madre, pensionata)</span><input type="text" data-jam="garante_chi" maxlength="160" value="' + esc(gar.chi || '') + '"></label></fieldset>';
  }

  function htmlConsenso(gia) {
    if (gia) return '';
    return '<div class="jam-fin"><p><b>Documenti finanziari.</b> Job Academy srl usa estratti conto, dichiarazioni, Centrale Rischi e documenti d\'identità solo per preparare la tua richiesta di microcredito e, con il tuo consenso, li inoltra al tutor convenzionato che segue la pratica e agli enti erogatori. I file restano nell\'archivio privato di Job Academy. <a href="' + INFORMATIVA + '" target="_blank" rel="noopener">Informativa completa</a></p>' +
      '<label class="check"><input type="checkbox" data-jam="consenso_fin"><span>Ho letto l\'informativa e acconsento al trattamento dei miei dati finanziari e al loro inoltro al tutor convenzionato e agli enti erogatori. <em>(serve solo se alleghi documenti)</em></span></label></div>';
  }

  function aggiorna(el) {
    var q = function (k) { var x = el.querySelector('[data-jam="' + k + '"]:checked') || el.querySelector('select[data-jam="' + k + '"]'); return x ? x.value : ''; };
    var ab = q('abilitazioni'), deb = q('debiti'), gar = q('garante');
    el.querySelectorAll('[data-jam-se="abilitazioni"]').forEach(function (x) { x.hidden = !(ab === 'ho' || ab === 'manca'); });
    el.querySelectorAll('[data-jam-se="debiti"]').forEach(function (x) { x.hidden = deb !== 'si'; });
    el.querySelectorAll('[data-jam-se="garante"]').forEach(function (x) { x.hidden = !(gar === 'morale' || gar === 'reale'); });
    var ns = el.querySelector('[data-jam-ns="certificazioni"]');
    if (ns && el.dataset.jamAuto !== ab) { el.dataset.jamAuto = ab; ns.checked = ab === 'no'; }
  }

  // monta domande + documenti + consenso dentro el
  function monta(el, ambito, opz) {
    opz = opz || {}; stile();
    el.classList.add('jam'); el.dataset.ambito = ambito;
    el.innerHTML = (opz.senzaDomande ? '' : htmlDomande(ambito, opz.valori, opz.completa)) +
      '<fieldset><legend>Documenti <span class="muted opt" style="font-weight:400">(facoltativi ora)</span></legend>' +
      '<p class="jam-nota">' + (opz.notaDocumenti || "Questa è la lista completa che chiedono gli enti. Allega quello che hai già: il resto lo potrai aggiungere dopo con il link che ti mandiamo. Se un documento ha più pagine, selezionale tutte insieme.") + '</p>' +
      htmlDocumenti(ambito, opz.stato) + '</fieldset>' + htmlConsenso(opz.consensoGia);
    if (!el.dataset.jamOn) {
      el.dataset.jamOn = '1';
      el.addEventListener('change', function () { aggiorna(el); });
    }
    aggiorna(el);
  }

  function valore(el, k) {
    var r = el.querySelector('[data-jam="' + k + '"]:checked');
    if (r && r.type === 'radio') return r.value;
    var x = el.querySelector('[data-jam="' + k + '"]');
    if (!x) return '';
    if (x.type === 'checkbox') return x.checked;
    return String(x.value || '').trim();
  }

  // legge tutto: risposte, dati della pratica, file per voce, «non serve», consenso
  function raccogli(el) {
    var v = function (k) { return valore(el, k); }, files = [], nonServe = [];
    el.querySelectorAll('input[data-jam-doc]').forEach(function (inp) {
      [].forEach.call(inp.files || [], function (f) { files.push({ codice: inp.dataset.jamDoc, persona: inp.dataset.jamPersona || 'lr', file: f }); });
    });
    el.querySelectorAll('[data-jam-ns]').forEach(function (c) { if (c.checked) nonServe.push(c.dataset.jamNs); });
    var dati = {}, richiesta = {};
    if (el.querySelector('[data-jam="finalita"]')) {
      var deb = v('debiti'), gar = v('garante');
      richiesta = { settore: v('settore'), esperienza: v('esperienza'), abilitazioni: v('abilitazioni'), abilitazioni_testo: v('abilitazioni_testo'),
        garante: gar, garante_note: v('garante_chi') };
      dati.relazione = { finalita: v('finalita'), obiettivi: v('obiettivi') };
      if (!el.querySelector('[data-jam="settore"]')) richiesta = {};
      if (gar) dati.garante = { tipo: gar, chi: gar === 'nessuno' ? '' : v('garante_chi') };
      if (deb === 'no') dati.affidamenti = { nessuno: true, righe: [] };
      else if (deb === 'si' && v('debiti_testo')) dati.affidamenti = { nessuno: false, righe: v('debiti_testo').split(/\n+/).filter(Boolean).slice(0, 10).map(function (t) { return { istituto: t.slice(0, 200) }; }) };
      if (v('pec')) dati.contatti = { pec: v('pec').toLowerCase() };
    }
    return { impresa: el.dataset.ambito, richiesta: richiesta, dati: dati, files: files, non_serve: nonServe, consenso_fin: v('consenso_fin') === true };
  }

  // messaggio di errore, oppure ''
  function valida(el) {
    var r = raccogli(el), bad = '', big = '';
    r.files.forEach(function (x) {
      if (!/\.(pdf|jpe?g|png)$/i.test(x.file.name)) bad = x.file.name;
      if (x.file.size > 10 * 1024 * 1024 && /\.pdf$/i.test(x.file.name)) big = x.file.name;
    });
    if (bad) return 'Il file "' + bad + '" non è PDF, JPG o PNG.';
    if (big) return 'Il file "' + big + '" supera i 10 MB. Riducilo o comprimilo.';
    if (r.files.length && !r.consenso_fin && el.querySelector('[data-jam="consenso_fin"]')) return 'Per allegare i documenti spunta il consenso sui dati finanziari (oppure togli gli allegati e mandali dopo).';
    var fin = el.querySelector('[data-jam="finalita"]');
    if (fin && fin.required && fin.value.trim().length < 10) return 'Scrivi in poche parole a cosa servono i soldi.';
    return '';
  }

  // file pronti per uploadDocs: un nome per voce e pagina, come nell'app (<codice>-<persona>-<ora>-<n>)
  function perUpload(files) {
    var ora = Date.now(), cont = {};
    return files.map(function (x) {
      var k = x.codice + '-' + x.persona; cont[k] = (cont[k] || 0) + 1;
      return { doc: x.codice, file: x.file, name: (x.codice + '-' + x.persona + '-' + ora + '-' + cont[k]).toLowerCase().replace(/[^a-z0-9-]/g, '-'), codice: x.codice, persona: x.persona };
    });
  }
  // dai percorsi caricati alle voci per il database
  function voci(items, paths) {
    var m = {};
    items.forEach(function (x) {
      var p = paths.filter(function (pa) { return pa.indexOf('/' + x.name + '.') > 0; })[0];
      if (!p) return;
      var k = x.codice + '|' + x.persona;
      (m[k] = m[k] || { codice: x.codice, persona: x.persona, paths: [] }).paths.push(p);
    });
    return Object.keys(m).map(function (k) { return m[k]; });
  }

  window.JAModulo = { monta: monta, raccogli: raccogli, valida: valida, perUpload: perUpload, voci: voci, caricaLista: caricaLista,
    htmlDocumenti: htmlDocumenti, stile: stile, esc: esc, VERSIONE_INFORMATIVA: VERSIONE_INFORMATIVA, INFORMATIVA: INFORMATIVA };
})();
