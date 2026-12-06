const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const cardOverlay = document.getElementById('cardOverlay');
const replayBtn = document.getElementById('replayBtn');
const hint = document.getElementById('hint');
const controls = document.getElementById('controls');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');

let W = window.innerWidth;
let H = window.innerHeight;
let DPR = 1;

function resize() {
  const vv = window.visualViewport;
  W = Math.round(vv ? vv.width : window.innerWidth);
  H = Math.round(vv ? vv.height : window.innerHeight);
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 150));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
resize();

const loadErrors = [];

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      loadErrors.push(src);
      resolve(null);
    };
    img.src = src;
  });
}

const images = {
  bg: null,
  boyIdle: null,
  boyWalk1: null,
  boyWalk2: null,
  boyNoCake: null,
  sisyBack: null,
  sisyLeft: null,
  sisyCake: null
};

const state = {
  boyX: 0.12,
  boyDir: 1,
  girlX: 0.83,
  girlPose: 'back',
  walking: false,
  delivered: false,
  walkTimer: 0,
  idleTimer: 0,
  targetX: null,
  particles: [],
  bubbleActive: false,
  bubbleIndex: 0,
  bubbleTimer: 0,
  typedChars: 0,
  readPauseTimer: 0,
  cardShown: false
};

const keys = { left: false, right: false };
const touchBtn = { left: false, right: false };

function hideHint() {
  hint.classList.add('hidden');
}

function advanceDialogue() {
  if (!state.bubbleActive || state.cardShown) return;
  const currentLine = FALAS_BALAO[state.bubbleIndex] || "";

  if (state.typedChars < currentLine.length) {
    state.typedChars = currentLine.length;
    state.bubbleTimer = currentLine.length / CHARS_PER_SECOND;
    state.readPauseTimer = 0;
    return;
  }

  if (state.bubbleIndex < FALAS_BALAO.length - 1) {
    state.bubbleIndex++;
    state.bubbleTimer = 0;
    state.typedChars = 0;
    state.readPauseTimer = 0;
  } else {
    state.cardShown = true;
    cardOverlay.classList.add('visible');
  }
}

window.addEventListener('keydown', (e) => {
  if (state.delivered && state.bubbleActive && !state.cardShown) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
      e.preventDefault();
      advanceDialogue();
      return;
    }
  }

  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    keys.right = true;
    state.targetX = null;
    hideHint();
  }
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    keys.left = true;
    state.targetX = null;
    hideHint();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
});

function releaseAllInputs() {
  keys.left = keys.right = false;
  touchBtn.left = touchBtn.right = false;
  btnLeft.classList.remove('active');
  btnRight.classList.remove('active');
  canvasPointerId = null;
}
window.addEventListener('blur', releaseAllInputs);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseAllInputs();
});

function clientXToSceneX(clientX) {
  const { drawX, drawW } = getSceneMetrics();
  return Math.max(0, Math.min(1, (clientX - drawX) / drawW));
}

let canvasPointerId = null;

canvas.addEventListener('pointerdown', (e) => {
  if (state.delivered) {
    e.preventDefault();
    advanceDialogue();
    return;
  }
  e.preventDefault();
  canvasPointerId = e.pointerId;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  state.targetX = clientXToSceneX(e.clientX);
  hideHint();
});

canvas.addEventListener('pointermove', (e) => {
  if (state.delivered || e.pointerId !== canvasPointerId) return;
  e.preventDefault();
  state.targetX = clientXToSceneX(e.clientX);
});

function endCanvasPointer(e) {
  if (e.pointerId === canvasPointerId) canvasPointerId = null;
}
canvas.addEventListener('pointerup', endCanvasPointer);
canvas.addEventListener('pointercancel', endCanvasPointer);

function bindHoldButton(el, side) {
  const press = (e) => {
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
    touchBtn[side] = true;
    state.targetX = null;
    el.classList.add('active');
    hideHint();
  };
  const release = () => {
    touchBtn[side] = false;
    el.classList.remove('active');
  };
  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('lostpointercapture', release);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
bindHoldButton(btnLeft, 'left');
bindHoldButton(btnRight, 'right');

['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) =>
  document.addEventListener(ev, (e) => e.preventDefault())
);
document.addEventListener('touchmove', (e) => {
  if (!cardOverlay.contains(e.target)) e.preventDefault();
}, { passive: false });
document.addEventListener('contextmenu', (e) => e.preventDefault());

replayBtn.addEventListener('click', () => {
  state.boyX = 0.24;
  state.boyDir = 1;
  state.girlPose = 'back';
  state.delivered = false;
  state.targetX = null;
  state.particles = [];
  state.bubbleActive = false;
  state.bubbleIndex = 0;
  state.bubbleTimer = 0;
  state.typedChars = 0;
  state.readPauseTimer = 0;
  state.cardShown = false;
  releaseAllInputs();
  cardOverlay.classList.remove('visible');
  controls.classList.remove('hidden');
});

function spawnCelebration(x, y) {
  const colors = ['#ff6b8b', '#ffd166', '#ff9ebb', '#ffffff', '#ff477e'];
  for (let i = 0; i < 45; i++) {
    const angle = (Math.PI * 2 * i) / 45 + (Math.random() - 0.5) * 0.3;
    const speed = 1.5 + Math.random() * 4.5;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.5,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      isHeart: Math.random() > 0.45
    });
  }
}

let lastTime = performance.now();

function update(dt) {
  state.idleTimer += dt;

  if (!state.delivered) {
    let move = 0;
    if (keys.right || touchBtn.right) move += 1;
    if (keys.left || touchBtn.left) move -= 1;

    if (move === 0 && state.targetX !== null) {
      const diff = state.targetX - state.boyX;
      if (Math.abs(diff) > 0.008) {
        move = diff > 0 ? 1 : -1;
      } else if (canvasPointerId === null) {
        state.targetX = null;
      }
    }

    if (move !== 0) {
      state.walking = true;
      state.boyDir = move;
      state.boyX += move * 0.17 * dt;
      state.boyX = Math.max(0.12, Math.min(state.girlX - DISTANCIA_ENTREGAR, state.boyX));
      state.walkTimer += dt * 7.5;
    } else {
      state.walking = false;
      state.walkTimer = 0;
    }

    const dist = state.girlX - state.boyX;

    if (dist <= DISTANCIA_ENTREGAR) {
      state.delivered = true;
      state.girlPose = 'cake';
      state.walking = false;
      state.boyDir = 1;

      releaseAllInputs();
      state.targetX = null;
      controls.classList.add('hidden');
      if (navigator.vibrate) navigator.vibrate([60, 40, 120]);

      const { drawX, drawW, drawH, groundY } = getSceneMetrics();
      const midX = drawX + drawW * ((state.boyX + state.girlX) / 2);
      spawnCelebration(midX, groundY - drawH * 0.16);

      if (FALAS_BALAO.length > 0) {
        state.bubbleActive = true;
        state.bubbleIndex = 0;
        state.bubbleTimer = 0;
        state.typedChars = 0;
        state.readPauseTimer = 0;
      } else {
        state.cardShown = true;
        cardOverlay.classList.add('visible');
      }
    } else if (dist <= DISTANCIA_VIRAR) {
      state.girlPose = 'left';
    } else {
      state.girlPose = 'back';
    }
  }

  if (state.bubbleActive && !state.cardShown) {
    const currentLine = FALAS_BALAO[state.bubbleIndex] || "";
    state.bubbleTimer += dt;
    state.typedChars = Math.min(currentLine.length, Math.floor(state.bubbleTimer * CHARS_PER_SECOND));

    if (state.typedChars >= currentLine.length) {
      state.readPauseTimer += dt;
      if (state.readPauseTimer >= TEMPO_LEITURA_BALAO) {
        advanceDialogue();
      }
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.life -= dt * 0.55;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

Promise.all([
  loadImage(ASSETS.bg),
  loadImage(ASSETS.boyIdle),
  loadImage(ASSETS.boyWalk1),
  loadImage(ASSETS.boyWalk2),
  loadImage(ASSETS.boyNoCake),
  loadImage(ASSETS.sisyBack),
  loadImage(ASSETS.sisyLeft),
  loadImage(ASSETS.sisyCake)
]).then(([bg, boyIdle, boyWalk1, boyWalk2, boyNoCake, sisyBack, sisyLeft, sisyCake]) => {
  images.bg = bg;
  images.boyIdle = boyIdle;
  images.boyWalk1 = boyWalk1;
  images.boyWalk2 = boyWalk2;
  images.boyNoCake = boyNoCake;
  images.sisyBack = sisyBack;
  images.sisyLeft = sisyLeft;
  images.sisyCake = sisyCake;
  lastTime = performance.now();
  requestAnimationFrame(loop);
});
