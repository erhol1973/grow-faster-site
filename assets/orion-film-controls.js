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
  const player = document.querySelector('[data-orion-player]');
  const controls = document.querySelector('.orion-film-controls');
  if (!video || !player || !controls) return;
  const get = name => controls.querySelector('[data-film-' + name + ']');
  const play = get('play'), mute = get('mute'), volume = get('volume'), position = get('position');
  const time = get('time'), language = get('language'), captions = get('captions');
  const transcript = get('transcript'), fullscreen = get('fullscreen');
  const feedback = get('feedback');
  const panel = document.querySelector('#orion-film-transcript');
  const closePanel = panel?.querySelector('[data-film-transcript-close]');
  const list = panel?.querySelector('[data-film-transcript-list]');
  const status = panel?.querySelector('[data-film-transcript-status]');
  if (![play,mute,volume,position,time,language,captions,transcript,fullscreen,feedback,panel,closePanel,list,status].every(Boolean)) return;
  const files = {nl:'/media/orion-voiceover-nl.mp4',fr:'/media/orion-voiceover-fr.mp4'};
  const posters = {nl:'/img/orion-werking-nl.webp',fr:'/img/orion-werking-fr.webp'};
  const tracks = [...video.querySelectorAll('track')];
  let subtitles = false;
  const format = seconds => {const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0; return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');};
  function updateTime() {
    time.textContent = format(video.currentTime) + ' / ' + format(video.duration || 35);
    position.disabled = !Number.isFinite(video.duration) || video.duration <= 0;
    if (Number.isFinite(video.duration) && video.duration > 0) position.value = String(Math.round(video.currentTime / video.duration * 1000));
  }
  function updatePlay() {const paused = video.paused;play.textContent = paused ? '▶' : '❚❚';play.setAttribute('aria-label', paused ? 'Film afspelen' : 'Pauzeren');}
  function updateVolume() {const off = video.muted || video.volume === 0; mute.textContent = off ? '🔇' : '🔊';mute.setAttribute('aria-label',off ? 'Geluid inschakelen' : 'Geluid uitschakelen');mute.setAttribute('aria-pressed',String(off));volume.value = String(video.volume);}
  function selectedTrack() {return tracks.find(t => t.srclang === language.value);}
  function showTranscript() {
    const track = selectedTrack(); list.replaceChildren();
    if (!track?.track.cues) {status.textContent = 'Transcript wordt geladen.';return;}
    const cues = [...track.track.cues];
    status.textContent = cues.length ? '' : 'Geen transcript beschikbaar.';
    for (const cue of cues) {
      const li=document.createElement('li'), button=document.createElement('button');
      button.type='button';button.textContent=format(cue.startTime)+'  '+cue.text;
      button.addEventListener('click',()=>{video.currentTime=cue.startTime;});
      li.append(button);list.append(li);
    }
  }
  function updateTracks() {
    panel.lang = language.value;
    video.lang = language.value;
    for (const track of tracks) track.track.mode = track === selectedTrack() ? (subtitles ? 'showing' : 'hidden') : 'disabled';
    captions.setAttribute('aria-pressed',String(subtitles));
    captions.setAttribute('aria-label',subtitles ? 'Ondertiteling uitschakelen' : 'Ondertiteling inschakelen');
    showTranscript();
  }
  tracks.forEach(track => {track.addEventListener('load',showTranscript);track.addEventListener('error',()=>{status.textContent='Transcript kon niet worden geladen.';});});
  play.addEventListener('click',async()=>{if(!video.paused){video.pause();return;}try{await video.play();}catch(error){if(error.name!=='AbortError'){video.controls=true;controls.hidden=true;}}});
  video.addEventListener('play',updatePlay);video.addEventListener('pause',updatePlay);video.addEventListener('ended',updatePlay);
  video.addEventListener('durationchange',()=>{position.disabled=!Number.isFinite(video.duration)||video.duration<=0;updateTime();});
  video.addEventListener('timeupdate',updateTime);video.addEventListener('volumechange',updateVolume);
  position.addEventListener('input',()=>{if(Number.isFinite(video.duration))video.currentTime=Number(position.value)/1000*video.duration;});
  mute.addEventListener('click',()=>{video.muted=!video.muted;if(!video.muted && video.volume===0)video.volume=1;});
  volume.addEventListener('input',()=>{video.volume=Number(volume.value);video.muted=false;});
  captions.addEventListener('click',()=>{subtitles=!subtitles;updateTracks();});
  function openPanel(open){panel.hidden=!open;transcript.setAttribute('aria-expanded',String(open));if(open){showTranscript();closePanel.focus();}else transcript.focus();}
  transcript.addEventListener('click',()=>openPanel(panel.hidden));closePanel.addEventListener('click',()=>openPanel(false));
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();openPanel(false);}});
  language.addEventListener('change',()=>{
    const previous=video.currentTime, wasPlaying=!video.paused;
    video.pause();video.poster=posters[language.value];video.src=files[language.value];
    video.addEventListener('loadedmetadata',()=>{video.currentTime=Math.min(previous,video.duration || previous);if(wasPlaying)video.play().catch(()=>{});},{once:true});
    video.load();updateTracks();
  });
  const standardFullscreen = () => typeof player.requestFullscreen === 'function' && document.fullscreenEnabled !== false;
  const nativeFullscreen = () => typeof video.webkitEnterFullscreen === 'function' && video.webkitSupportsFullscreen === true;
  const updateFullscreen = () => {
    const active = Boolean(document.fullscreenElement || video.webkitDisplayingFullscreen);
    fullscreen.hidden = !active && !standardFullscreen() && !nativeFullscreen();
    fullscreen.setAttribute('aria-label',active ? 'Volledig scherm afsluiten' : 'Volledig scherm');
  };
  fullscreen.addEventListener('click',async()=>{
    feedback.textContent = '';
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (video.webkitDisplayingFullscreen && video.webkitExitFullscreen) video.webkitExitFullscreen();
      else if (standardFullscreen()) {
        try { await player.requestFullscreen(); }
        catch (error) { if (nativeFullscreen()) video.webkitEnterFullscreen(); else throw error; }
      } else if (nativeFullscreen()) video.webkitEnterFullscreen();
      else feedback.textContent = 'Volledig scherm is niet beschikbaar in deze browser.';
    } catch { feedback.textContent = 'Volledig scherm kon niet worden geopend.'; }
    updateFullscreen();
  });
  document.addEventListener('fullscreenchange',updateFullscreen);
  video.addEventListener('webkitbeginfullscreen',updateFullscreen);
  video.addEventListener('webkitendfullscreen',updateFullscreen);
  video.addEventListener('loadedmetadata',updateFullscreen);
  video.addEventListener('canplay',updateFullscreen);
  video.addEventListener('playing',updateFullscreen);
  updateFullscreen();
  video.controls=false;controls.hidden=false;updateTracks();updatePlay();updateTime();updateVolume();
})();
