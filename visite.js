// Contatore delle visite di bValue HR: +1 al giorno per fonte nel nostro Firebase (bvalue-lista-attesa).
// Nessun dato personale, nessun cookie, nessun servizio di terzi. Si leggono solo numeri: raccolta "visite".
(function () {
  try {
    if (document.visibilityState === 'prerender') return;
    var q = new URLSearchParams(location.search);
    var f = (q.get('utm_source') || q.get('fonte') || 'sito').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'sito';
    if (navigator.webdriver) f = 'automatico';            // browser comandati da programmi (prove, robot)
    var g = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date()); // AAAA-MM-GG
    var P = 'projects/bvalue-lista-attesa/databases/(default)/documents';
    var base = window.VISITE_BASE || 'https://firestore.googleapis.com/v1/';
    fetch(base + P + ':commit?key=AIzaSyDQc6DBN6l7RErp88-gmVFjHeJoz1_kiJo', {
      method: 'POST', keepalive: true, credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: [{
        update: { name: P + '/visite/' + g + '_' + f, fields: { giorno: { stringValue: g }, fonte: { stringValue: f } } },
        updateMask: { fieldPaths: ['giorno', 'fonte'] },
        updateTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }]
      }] })
    }).catch(function () {});
  } catch (e) {}
})();
