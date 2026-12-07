(() => {
  const enlarge = document.querySelector('[data-orion-enlarge]');
  const dialog = document.querySelector('.orion-lightbox');
  if (enlarge && dialog && typeof dialog.showModal === 'function') {
    enlarge.addEventListener('click', event => { event.preventDefault(); dialog.showModal(); });
    dialog.querySelector('[data-orion-close]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => enlarge.focus());
  }
  const video = document.querySelector('#orion-film');
  const controls = document.querySelector('.orion-film-controls');
  if (!video || !controls) return;
  const play = controls.querySelector('[data-film-play]');
  const sound = controls.querySelector('[data-film-sound]');
  const position = controls.querySelector('[data-film-position]');
  if (!play || !sound || !position) return;
  video.controls = false;
  controls.hidden = false;
  position.disabled = true;
  const updatePlay = () => { play.textContent = video.paused ? 'Film afspelen' : 'Pauzeren'; };
  play.addEventListener('click', async () => {
    if (!video.paused) { video.pause(); return; }
    try { await video.play(); } catch (error) {
      if (error.name !== 'AbortError') { video.controls = true; controls.hidden = true; }
    }
  });
  video.addEventListener('play', updatePlay);
  video.addEventListener('pause', updatePlay);
  video.addEventListener('ended', updatePlay);
  video.addEventListener('durationchange', () => { position.disabled = !Number.isFinite(video.duration) || video.duration <= 0; });
  video.addEventListener('timeupdate', () => {
    if (Number.isFinite(video.duration) && video.duration > 0) position.value = String(Math.round(video.currentTime / video.duration * 1000));
  });
  position.addEventListener('input', () => {
    if (Number.isFinite(video.duration)) video.currentTime = Number(position.value) / 1000 * video.duration;
  });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? 'Geluid aan' : 'Geluid uit';
    sound.setAttribute('aria-pressed', String(video.muted));
  });
})();
