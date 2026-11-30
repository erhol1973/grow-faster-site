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
