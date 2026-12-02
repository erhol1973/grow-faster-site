const copyButton = document.getElementById('copy-email');
const email = document.getElementById('contact-email');
const feedback = document.getElementById('copy-status');
if (copyButton && email && feedback && navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      feedback.textContent = copyButton.dataset.copySuccess || 'E-mailadres gekopieerd.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = copyButton.dataset.copyFallback || 'Het adres is geselecteerd. Gebruik de kopieerfunctie van uw toestel.';
    }
  });
}

const requestForm = document.getElementById('strategy-request');
if (requestForm && window.crypto?.randomUUID && window.fetch) {
  const live = ['grow-faster.be', 'www.grow-faster.be'].includes(location.hostname);
  const project = live ? 'dbooobckaqbkrmkpcuem' : 'gqsvoioccvklzfmdmexy';
  const publicKey = live ? 'sb_publishable_HXfGzzlpKOo8oh7Fjo4N-Q_lI418Hat' : 'sb_publishable_PrzDBgnoLtpUjOLnAM0lfw_up3URiTf';
  const status = document.getElementById('request-status');
  const button = requestForm.querySelector('button');
  let requestId = crypto.randomUUID();
  requestForm.addEventListener('input', () => {
    requestId = crypto.randomUUID();
    status.textContent = '';
  });
  requestForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const fields = [...requestForm.querySelectorAll('input, textarea')];
    button.disabled = true;
    fields.forEach(field => { field.readOnly = true; });
    try {
      const response = await fetch('https://' + project + '.supabase.co/rest/v1/rpc/submit_strategy_request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: publicKey },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          request_id: requestId,
          reply_email: requestForm.elements.reply_email.value.trim(),
          question: requestForm.elements.question.value.trim(),
          language: document.documentElement.lang.slice(0, 2),
        }),
      });
      if (!response.ok || await response.json() !== true) throw new Error('Unconfirmed');
      requestForm.reset();
      requestForm.hidden = true;
      status.textContent = requestForm.dataset.success;
      status.focus();
    } catch {
      status.textContent = requestForm.dataset.error;
    } finally {
      fields.forEach(field => { field.readOnly = false; });
      button.disabled = false;
    }
  });
  requestForm.hidden = false;
}
