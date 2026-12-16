(() => {
  'use strict';
  const form = document.getElementById('contact-form');
  if (!form) return;

  const ENDPOINT = 'https://contact-form-bauernhof-heidengraben.ehmann-hannes07.workers.dev';
  const statusEl = form.querySelector('.form-status');
  const submitBtn = form.querySelector('button[type="submit"]');

  // „Anfragen“-Button an einer Produktkarte: Produkt vorauswählen und zum Formular springen
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-anfrage]');
    if (!btn) return;
    const box = [...form.querySelectorAll('[data-produkt]')].find(el => el.dataset.produkt === btn.dataset.anfrage);
    if (box) box.checked = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Wird gesendet …';
    statusEl.hidden = true;

    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    // Ausgewählte Produkte stehen vorn in der Nachricht (der Worker bleibt unverändert)
    const gewaehlt = [...form.querySelectorAll('[data-produkt]:checked')].map(el => el.dataset.produkt);
    if (gewaehlt.length) payload.nachricht = 'Anfrage zu: ' + gewaehlt.join(', ') + '\n\n' + (payload.nachricht || '');

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('request failed');
      form.reset(); // setzt auch die Produktauswahl zurück
      statusEl.hidden = false;
      statusEl.dataset.state = 'ok';
      statusEl.textContent = 'Vielen Dank! Ihre Nachricht ist angekommen, wir melden uns zeitnah.';
    } catch {
      statusEl.hidden = false;
      statusEl.dataset.state = 'error';
      statusEl.textContent = 'Die Nachricht konnte gerade nicht gesendet werden. Bitte rufen Sie uns alternativ unter 07382 9387603 an.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Nachricht senden';
    }
  });
})();
