// Contatore delle visite di bValue HR: +1 al giorno per fonte nel nostro Firebase (bvalue-lista-attesa).
// Nessun dato personale, nessun cookie, nessun servizio di terzi. Si leggono solo numeri: raccolta "visite".
(function () {
  try {
    if (document.visibilityState === 'prerender') return;
    var q = new URLSearchParams(location.search);
    // Senza parametro nel link: la fonte viene dal sito da cui si arriva (solo il nome del dominio, mai l'indirizzo intero).
    var r = '';
    try { r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    var ref = '';
    if (r && !/(^|\.)bvaluehr\.com$/.test(r)) {
      var m = [['google', /(^|\.)google\./], ['bing', /(^|\.)bing\.com$/], ['duckduckgo', /duckduckgo\.com$/],
        ['yahoo', /(^|\.)yahoo\./], ['ecosia', /ecosia\.org$/], ['yandex', /(^|\.)yandex\./],
        ['linkedin', /(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/], ['facebook', /(^|\.)facebook\.com$|(^|\.)fb\.com$/],
        ['instagram', /instagram\.com$/], ['chatgpt', /chatgpt\.com$|openai\.com$/], ['bvalue-it', /(^|\.)bvalue\.it$/]];
      for (var i = 0; i < m.length && !ref; i++) if (m[i][1].test(r)) ref = m[i][0];
      ref = ref || 'altro-sito';
    }
    var f = (q.get('utm_source') || q.get('fonte') || ref || 'sito').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'sito';
    // Su una pagina guida, se la fonte non viene dal link (?fonte=), si aggiunge la pagina d'arrivo: es. google-g-software.
    // Così si sa quale guida porta le visite da Google e dagli altri siti. Solo il nome breve della pagina, mai l'indirizzo.
    var pag = { 'trasparenza-retributiva': 'g-trasparenza', 'annunci-lavoro-fascia-retributiva': 'g-annunci',
      'software-hr-aziende-100-dipendenti': 'g-software', 'conservazione-cv-candidati': 'g-cv' }[location.pathname.replace(/^\/|\.html$|\/$/g, '')] || '';
    // I link di ChatGPT portano utm_source=chatgpt.com: anche lì si aggiunge la pagina (senza finale = home).
    if (pag && ((!q.get('utm_source') && !q.get('fonte')) || /^chatgpt/.test(f))) f = (f + '-' + pag).slice(0, 40);
    if (navigator.webdriver) f = 'automatico';            // browser comandati da programmi (prove, robot)
    var g = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date()); // AAAA-MM-GG
    var P = 'projects/bvalue-lista-attesa/databases/(default)/documents';
    var base = window.VISITE_BASE || 'https://firestore.googleapis.com/v1/';
    var conta = function (fonte) {
      fetch(base + P + ':commit?key=AIzaSyDQc6DBN6l7RErp88-gmVFjHeJoz1_kiJo', {
        method: 'POST', keepalive: true, credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ writes: [{
          update: { name: P + '/visite/' + g + '_' + fonte, fields: { giorno: { stringValue: g }, fonte: { stringValue: fonte } } },
          updateMask: { fieldPaths: ['giorno', 'fonte'] },
          updateTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }]
        }] })
      }).catch(function () {});
    };
    // Pagina che i clienti aprono dalla mail di Vera HR: si conta a parte, con il prefisso "passo-", così non entra
    // nelle visite del sito. Solo due numeri (pagina aperta, PDF aperto): non si sa quale azienda è.
    if (/^\/vera-hr-clienti(\/|$)/.test(location.pathname) && !navigator.webdriver) {
      conta('passo-vera-clienti-aperta');
      var pdfContato = false;
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href$=".pdf"]');
        if (a && !pdfContato) { pdfContato = true; conta('passo-vera-clienti-pdf'); }
      });
      return;
    }
    conta(f);
    // Due passi del modulo della lista, una volta per pagina aperta: modulo visto e modulo iniziato (primo campo toccato).
    // Non sono visite: hanno il prefisso "passo-" e vanno tolti dal totale. Mai i dati scritti nel modulo.
    var modulo = document.getElementById('wlform');
    // Chi arriva dai post o dalle guide atterra già sul modulo: i suoi passi si contano a parte (-post, -guida).
    // Senza finale = chi apre la home da sé.
    var gr = /^(linkedin|risposta-vera-hr)/.test(f) ? '-post' : /^guida-/.test(f) ? '-guida' : '';
    if (modulo && !navigator.webdriver) {
      // Chi apre la home da sé con uno schermo da telefono (stessa larghezza del CSS, 700 px) si conta anche a parte.
      // Solo la larghezza dello schermo, nessun dato sul dispositivo.
      var tel = !gr && window.matchMedia && matchMedia('(max-width:700px)').matches;
      var passo = function (nome) { conta('passo-' + nome + gr); if (tel) conta('passo-tel-' + nome); };
      if (tel) conta('passo-tel-visita');
      modulo.addEventListener('focusin', function () { passo('modulo-iniziato'); }, { once: true });
      // Quante volte si apre la richiesta di demo (#demo), una volta per pagina aperta.
      var demoContata = false;
      var guardaDemo = function () { if (!demoContata && location.hash === '#demo') { demoContata = true; passo('demo-aperta'); } };
      addEventListener('hashchange', guardaDemo); guardaDemo();
      if ('IntersectionObserver' in window) {
        var oss = new IntersectionObserver(function (v) {
          if (v.some(function (x) { return x.isIntersecting; })) { oss.disconnect(); passo('modulo-visto'); }
        }, { threshold: 0.1 });
        oss.observe(modulo);
      }
    }
  } catch (e) {}
})();
