let language = new URLSearchParams(location.search).get('lang');
if (!language && location.pathname === '/index.html') {
  try { language = localStorage.getItem('avs-lang'); } catch { /* The Dutch page remains available. */ }
}
if (language === 'fr' || language === 'en') location.replace('/' + language + '/' + location.hash);

function select(choice) {
  const group = choice.closest('[data-group]');
  for (const button of group.querySelectorAll('[data-choice]')) {
    const active = button === choice;
    button.setAttribute('aria-pressed', active);
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (panel) panel.hidden = !active;
  }
}

document.addEventListener('click', event => {
  const choice = event.target.closest('[data-choice]');
  if (choice) select(choice);
  if (event.target.closest('.model-loop')) {
    const step = document.getElementById('model-verify');
    select(step);
    step.focus({ preventScroll: true });
  }
});

function openVerification() {
  if (location.hash === '#model-verify') select(document.getElementById('model-verify'));
}
addEventListener('hashchange', openVerification);
openVerification();

const menu = document.querySelector('.menu');
const toggle = menu.querySelector('summary');
menu.addEventListener('toggle', () => toggle.setAttribute('aria-label', menu.open ? 'Sluit menu' : 'Open menu'));
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    toggle.focus();
  }
});
