(() => {
  let language = new URLSearchParams(location.search).get('lang');
  if (!language && location.pathname === '/index.html') {
    try { language = localStorage.getItem('avs-lang'); } catch { return; }
  }
  if (language === 'fr' || language === 'en') {
    location.replace('/' + language + '/' + location.hash);
  }
})();
