const $ = sel => document.querySelector(sel);
const grid = $("#grid");
const scoreEl = $("#score");
const timeEl = $("#time");
const startBtn = $("#startBtn");
const pauseBtn = $("#pauseBtn");
const resetBtn = $("#resetBtn");
const modeSel = $("#mode");
const levelSel = $("#level");

let holes = [];
let score = 0;
let timeLeft = 60;
let running = false;
let paused = false;
let timerId = null;
let popperId = null;
let vibrateOK = 'vibrate' in navigator;

// create 9 holes
for (let i=0;i<9;i++){
  const hole = document.createElement('div');
  hole.className = 'hole';
  const mole = document.createElement('div');
  mole.className = 'mole';
  mole.setAttribute('role','button');
  mole.setAttribute('aria-label','mole');
  mole.innerHTML = '<img alt="mole" src="data:image/svg+xml;utf8,'+encodeURIComponent(svgMole())+'">';
  mole.addEventListener('pointerdown', hit);
  hole.appendChild(mole);
  grid.appendChild(hole);
  holes.push({hole, mole, up:false});
}

function svgMole(){
  // cute SVG mole with big eyes
  return `
    <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g" cx="50%" cy="50%">
          <stop offset="0%" stop-color="#8d6e63"/><stop offset="100%" stop-color="#5d4037"/>
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="150" rx="90" ry="18" fill="#000" opacity=".2"/>
      <g>
        <rect x="30" y="40" rx="30" ry="30" width="140" height="100" fill="url(#g)" />
        <circle cx="80" cy="80" r="18" fill="#fff"/><circle cx="120" cy="80" r="18" fill="#fff"/>
        <circle cx="80" cy="80" r="8" fill="#222"/><circle cx="120" cy="80" r="8" fill="#222"/>
        <rect x="90" y="95" width="20" height="10" rx="4" fill="#ef9a9a"/>
      </g>
    </svg>`;
}

function hit(e){
  if (!running) return;
  const mole = e.currentTarget;
  if (!mole.classList.contains('up')) return;
  mole.classList.remove('up');
  mole.classList.add('hit');
  setTimeout(()=>mole.classList.remove('hit'), 200);
  score += 1;
  scoreEl.textContent = score;
  if (vibrateOK) navigator.vibrate(20);
}

function popOnce(){
  // choose some random holes to pop up
  const n = difficultyCount();
  for (let i=0;i<n;i++){
    const idx = Math.floor(Math.random()*holes.length);
    const x = holes[idx];
    x.mole.classList.add('up');
    // auto hide after duration
    const dur = upDuration();
    setTimeout(()=>x.mole.classList.remove('up'), dur);
  }
}

function difficultyCount(){
  switch(levelSel.value){
    case 'easy': return 1;
    case 'hard': return 3;
    default: return 2;
  }
}

function upDuration(){
  switch(levelSel.value){
    case 'easy': return 1200;
    case 'hard': return 650;
    default: return 900;
  }
}

function intervalMs(){
  switch(levelSel.value){
    case 'easy': return 1000;
    case 'hard': return 450;
    default: return 700;
  }
}

function start(){
  if (running && !paused) return;
  running = true; paused = false;
  score = 0; scoreEl.textContent = '0';
  timeLeft = modeSel.value==='timer' ? 60 : Infinity;
  timeEl.textContent = isFinite(timeLeft) ? timeLeft : '∞';
  clearInterval(timerId); clearInterval(popperId);

  // timer
  if (isFinite(timeLeft)){
    timerId = setInterval(()=>{
      if (paused) return;
      timeLeft -= 1;
      timeEl.textContent = timeLeft;
      if (timeLeft<=0){ finish(); }
    }, 1000);
  }

  // popper
  popperId = setInterval(()=>{
    if (paused) return;
    popOnce();
  }, intervalMs());
}

function pause(){
  paused = !paused;
  pauseBtn.textContent = paused ? '再開' : 'いち時停止';
}

function reset(){
  running = false; paused = false;
  score = 0; timeLeft = 60;
  scoreEl.textContent = '0'; timeEl.textContent = '60';
  clearInterval(timerId); clearInterval(popperId);
  holes.forEach(h=>h.mole.classList.remove('up','hit'));
  pauseBtn.textContent = 'いち時停止';
}

function finish(){
  running = false;
  clearInterval(timerId); clearInterval(popperId);
  holes.forEach(h=>h.mole.classList.remove('up'));
  alert('おしまい！ スコア: '+score);
}

startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', pause);
resetBtn.addEventListener('click', reset);

// PWA
if ('serviceWorker' in navigator){
  window.addEventListener('load', ()=> navigator.serviceWorker.register('./service-worker.js'));
}
