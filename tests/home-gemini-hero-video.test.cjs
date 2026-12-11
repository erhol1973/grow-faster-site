'use strict';
// NL homepage (Gemini build): the hero is a silent, full-width loop of a licensed stock clip (Pexels 8425716) over its still.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');const read=f=>fs.readFileSync(path.join(root,f),'utf8');

test('homepage hero loops stay within the same budgets as the earlier hero video and are published',()=>{
  for(const [file,max] of [['media/hero-home-1280.mp4',800*1024],['media/hero-home-1920.mp4',1536*1024],['gemini/web-images/grow-faster-hero.webp',120*1024]]){
    const size=fs.statSync(path.join(root,file)).size;assert.ok(size>0&&size<=max,`${file}: ${size} bytes`);}
  const {publicFiles}=require('../scripts/sei-public-surface.cjs');
  for(const file of ['media/hero-home-1280.mp4','media/hero-home-1920.mp4'])assert.ok(publicFiles.includes(file),file);
});

test('homepage hero video is decorative, muted, looping, inline, lazy and has no audio track or controls',()=>{
  const page=read('gemini/src/HomePage.tsx');
  const v=page.match(/<video className="hero-video"[^>]*>/)[0];
  for(const a of ['muted','loop','playsInline','preload="none"','aria-hidden="true"'])assert.ok(v.includes(a),a);
  assert.doesNotMatch(v,/\bautoPlay\b|\bcontrols\b|\bsrc=/,'the script starts playback only without reduced motion');
  assert.match(page,/<source src="\/media\/hero-home-1920\.mp4" media="\(min-width:62rem\)" type="video\/mp4" \/>\s*<source src="\/media\/hero-home-1280\.mp4" type="video\/mp4" \/>/);
  assert.doesNotMatch(page,/Bekijk ons beslismodel/,'the hero keeps one action');
  const head=fs.readFileSync(path.join(root,'media/hero-home-1920.mp4')).subarray(0,4096).toString('latin1');
  assert.doesNotMatch(head,/soun|mp4a/,'no audio track');
  const js=read('gemini/home/home.js');
  assert.match(js,/prefers-reduced-motion: reduce[\s\S]*video\.muted = true; video\.play\(\)/);
});
