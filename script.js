const $ = id => document.getElementById(id);
const timeEl = $('time'), statusEl = $('status'), ring = $('ring'), card = $('card');
const minsEl = $('mins'), startB = $('start'), pauseB = $('pause'), resetB = $('reset'), stopB = $('stop');
let total = 0, left = 0, endAt = 0, tick = null, ctx = null, beepTimer = null;

const fmt = s => {
  s = Math.max(0, Math.ceil(s));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  return (h ? p(h) + ':' : '') + p(m) + ':' + p(sec);
};
const show = () => {
  timeEl.textContent = fmt(left);
  ring.style.setProperty('--p', total ? (left / total) * 100 : 100);
  document.title = fmt(left) + ' - VIP Timer';
};
const readMins = () => Math.max(0, parseFloat(minsEl.value) || 0) * 60;

function beep() {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'square'; o.frequency.value = 880;
  g.gain.setValueAtTime(0.25, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + 0.35);
}
function alarmOn() {
  card.classList.add('ringing'); stopB.hidden = false; statusEl.textContent = 'Waqt khatam!';
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) {}
  let n = 0;
  const go = () => { if (ctx) { beep(); setTimeout(beep, 450); } if (navigator.vibrate) navigator.vibrate(300); };
  go(); beepTimer = setInterval(go, 1200);
}
function alarmOff() {
  clearInterval(beepTimer); beepTimer = null;
  card.classList.remove('ringing'); stopB.hidden = true;
}
function run() {
  tick = setInterval(() => {
    left = (endAt - Date.now()) / 1000;
    if (left <= 0) { left = 0; clearInterval(tick); tick = null; show(); finish(); return; }
    show();
  }, 200);
}
function finish() {
  startB.disabled = false; pauseB.disabled = true; startB.textContent = 'Start';
  alarmOn();
}
startB.onclick = () => {
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) {} // browser ko sound ki ijazat
  alarmOff();
  if (!left || left === total && !tick) { total = left = readMins(); }
  if (total <= 0) { statusEl.textContent = 'Minutes sahi dalo'; return; }
  endAt = Date.now() + left * 1000;
  startB.disabled = true; pauseB.disabled = false; statusEl.textContent = 'Ulti ginti jaari...';
  show(); run();
};
pauseB.onclick = () => {
  if (tick) { clearInterval(tick); tick = null; pauseB.textContent = 'Resume'; startB.disabled = true; statusEl.textContent = 'Ruka hua'; }
  else { endAt = Date.now() + left * 1000; pauseB.textContent = 'Pause'; statusEl.textContent = 'Ulti ginti jaari...'; run(); }
};
resetB.onclick = () => {
  clearInterval(tick); tick = null; alarmOff();
  total = left = readMins(); startB.disabled = false; pauseB.disabled = true;
  pauseB.textContent = 'Pause'; statusEl.textContent = 'Tayyar'; show();
};
stopB.onclick = () => { alarmOff(); resetB.click(); };
minsEl.oninput = () => { if (!tick && pauseB.disabled) { total = left = readMins(); show(); } };
document.querySelectorAll('.presets button').forEach(b => b.onclick = () => { minsEl.value = b.dataset.m; resetB.click(); });

// 3D tilt: mouse ke saath card ghoomta hai
document.addEventListener('pointermove', e => {
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  card.style.setProperty('--ry', (x * 16) + 'deg');
  card.style.setProperty('--rx', (-y * 16) + 'deg');
});
resetB.click();
