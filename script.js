const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 767px)');

/* ---------- Fade-up saat kartu masuk layar ---------- */
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('visible'));
}

/* ---------- Paralaks ---------- */
const clouds = document.getElementById('clouds');
const frames = [...document.querySelectorAll('.frame')];
let ticking = false;

function parallax() {
  ticking = false;
  const factor = mobile.matches ? 0.6 : 1; // amplitudo dikurangi 40% di HP
  if (reduceMotion.matches) {
    clouds.style.transform = '';
    frames.forEach((f) => f.firstElementChild.style.removeProperty('--shift'));
    return;
  }
  // modulo 900 = tinggi satu ubin awan, jadi awan tidak pernah habis
  const y = (Math.max(window.scrollY, 0) * 0.25 * factor) % 900;
  clouds.style.transform = `translate3d(0, ${-y}px, 0)`;

  const vh = window.innerHeight;
  frames.forEach((frame) => {
    const r = frame.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2); // -1 s.d. 1
    const shift = Math.max(-1, Math.min(1, p)) * 8 * factor;
    frame.firstElementChild.style.setProperty('--shift', `${shift.toFixed(2)}px`);
  });
}
function requestParallax() {
  if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
}
window.addEventListener('scroll', requestParallax, { passive: true });
window.addEventListener('resize', requestParallax);
reduceMotion.addEventListener?.('change', requestParallax);
parallax();

/* ---------- Musik latar ---------- */
const audio = document.getElementById('audio');
const musicBtn = document.getElementById('musicBtn');
const musicLabel = document.getElementById('musicLabel');
const firstEvents = ['pointerup', 'touchend', 'click', 'keydown', 'scroll'];
let waiting = true; // menunggu interaksi pertama

function syncButton() {
  const playing = !audio.paused;
  musicBtn.classList.toggle('playing', playing);
  musicBtn.setAttribute('aria-pressed', String(playing));
  musicLabel.textContent = playing ? 'Jeda Musik' : 'Putar Musik';
}
function stopWaiting() {
  waiting = false;
  firstEvents.forEach((ev) => window.removeEventListener(ev, autoStart));
}
function autoStart(e) {
  if (!waiting || (e.target instanceof Node && musicBtn.contains(e.target))) return;
  audio.volume = 0.6;
  // Browser bisa menolak (mis. saat hanya scroll); coba lagi di sentuhan berikutnya
  audio.play().then(stopWaiting).catch(() => {});
}
firstEvents.forEach((ev) => window.addEventListener(ev, autoStart, { passive: true }));

musicBtn.addEventListener('click', () => {
  stopWaiting(); // pilihan manual pengguna tidak boleh ditimpa
  if (audio.paused) audio.play().catch(() => showToast('Musik belum bisa diputar'));
  else audio.pause();
});
audio.addEventListener('play', syncButton);
audio.addEventListener('pause', syncButton);

/* ---------- Footer ---------- */
const toast = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    // cadangan untuk browser dalam aplikasi (mis. Instagram) atau non-HTTPS
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}
document.getElementById('copyBtn').addEventListener('click', async () => {
  const url = window.location.href.split('#')[0];
  showToast((await copyText(url)) ? 'Link berhasil disalin ✓' : `Salin manual: ${url}`);
});
document.getElementById('topBtn').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
});
