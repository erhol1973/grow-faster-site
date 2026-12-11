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

const video = document.querySelector('.hero-video');
if (video && !matchMedia('(prefers-reduced-motion: reduce)').matches) { video.muted = true; video.play().catch(() => {}); }

document.addEventListener('click', event => {
  const choice = event.target.closest('[data-choice]');
  if (choice) select(choice);
  const motion = event.target.closest('.hero-motion');
  if (motion) (motion.ariaPressed = motion.ariaPressed !== 'true') ? video.pause() : video.play().catch(() => {});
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
