// ─────────────────────────────────────────────────────────────
// التعرف على الكلام من الصفر — المرحلة 1: معالجة الإشارة (DSP). لا مكتبات صوت جاهزة.
//   إشارة PCM (16kHz) → تضخيم مسبق → تقطيع لإطارات (25ms كل 10ms) → نافذة Hamming
//   → FFT → طيف القدرة → مرشحات Mel → log → DCT → MFCC → (مشتقات Δ) → توحيد المتوسط والتباين (CMVN)
// ─────────────────────────────────────────────────────────────
export const SR = 16000, FRAME = 400, HOP = 160, NFFT = 512, NMEL = 26, NCEP = 13

/** FFT ثنائي الأساس (Cooley–Tukey) في المكان. re/im طولهما قوة 2. */
export function fft(re, im) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang)
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr
      }
    }
  }
}
const hz2mel = f => 2595 * Math.log10(1 + f / 700), mel2hz = m => 700 * (10 ** (m / 2595) - 1)
/** مرشحات Mel المثلثية: مصفوفة [NMEL][NFFT/2+1]. */
export function melBank(sr = SR, nfft = NFFT, nmel = NMEL, lo = 60, hi = sr / 2) {
  const pts = Array.from({ length: nmel + 2 }, (_, i) => mel2hz(hz2mel(lo) + (hz2mel(hi) - hz2mel(lo)) * i / (nmel + 1)))
  const bins = pts.map(f => Math.floor((nfft + 1) * f / sr)), bank = []
  for (let m = 1; m <= nmel; m++) {
    const row = new Float32Array(nfft / 2 + 1)
    for (let k = bins[m - 1]; k < bins[m]; k++) row[k] = (k - bins[m - 1]) / Math.max(1, bins[m] - bins[m - 1])
    for (let k = bins[m]; k < bins[m + 1]; k++) row[k] = (bins[m + 1] - k) / Math.max(1, bins[m + 1] - bins[m])
    bank.push(row)
  }
  return bank
}
const BANK = melBank(), WIN = Float32Array.from({ length: FRAME }, (_, i) => 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (FRAME - 1)))
const DCT = Array.from({ length: NCEP }, (_, k) => Float32Array.from({ length: NMEL }, (_, n) => Math.cos(Math.PI * k * (n + 0.5) / NMEL)))

/** log-Mel + MFCC لكل إطار. يرجع { logmel:[T][26], mfcc:[T][13], energy:[T] }. */
export function frontEnd(x) {
  const n = x.length, T = n < FRAME ? 0 : 1 + Math.floor((n - FRAME) / HOP), logmel = [], mfcc = [], energy = []
  const re = new Float64Array(NFFT), im = new Float64Array(NFFT)
  for (let t = 0; t < T; t++) {
    const s = t * HOP; re.fill(0); im.fill(0); let e = 0
    for (let i = 0; i < FRAME; i++) { const v = (x[s + i] - 0.97 * (i ? x[s + i - 1] : 0)) * WIN[i]; re[i] = v; e += v * v }   // pre-emphasis + Hamming
    fft(re, im)
    const pw = new Float32Array(NFFT / 2 + 1); for (let k = 0; k <= NFFT / 2; k++) pw[k] = (re[k] * re[k] + im[k] * im[k]) / NFFT
    const lm = BANK.map(row => { let a = 0; for (let k = 0; k < row.length; k++) a += row[k] * pw[k]; return Math.log(a + 1e-10) })
    logmel.push(lm); mfcc.push(DCT.map(r => { let a = 0; for (let m = 0; m < NMEL; m++) a += r[m] * lm[m]; return a })); energy.push(Math.log(e + 1e-10))
  }
  return { logmel, mfcc, energy }
}
/** مشتقات Δ بصيغة الانحدار على ±2 إطار. */
export function deltas(F, N = 2) {
  const T = F.length, d = F[0]?.length || 0; let den = 0; for (let n = 1; n <= N; n++) den += 2 * n * n
  return F.map((_, t) => { const o = new Float32Array(d); for (let n = 1; n <= N; n++) { const a = F[Math.min(T - 1, t + n)], b = F[Math.max(0, t - n)]; for (let i = 0; i < d; i++) o[i] += n * (a[i] - b[i]) / den } return o })
}
/** CMVN: يطرح متوسط كل معامل ويقسم على انحرافه، فيقلّ أثر الميكروفون وارتفاع الصوت. */
export function cmvn(F) {
  const T = F.length, d = F[0].length, mu = new Float32Array(d), sd = new Float32Array(d)
  for (const f of F) for (let i = 0; i < d; i++) mu[i] += f[i] / T
  for (const f of F) for (let i = 0; i < d; i++) sd[i] += (f[i] - mu[i]) ** 2 / T
  return F.map(f => Float32Array.from(f, (v, i) => (v - mu[i]) / (Math.sqrt(sd[i]) + 1e-6)))
}
/** كشف بداية/نهاية الكلام بطاقة الإطارات (VAD). يرجع [أول إطار, آخر إطار] أو null لو لا كلام. */
export function endpoints(energy, { margin = 2.2, pad = 6, minFrames = 12 } = {}) {
  if (energy.length < minFrames) return null
  const sorted = [...energy].sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * 0.1)], peak = sorted[sorted.length - 1]
  if (peak - floor < 3) return null                                  // لا فرق بين الصمت والصوت: ضوضاء فقط
  const thr = floor + Math.max(margin, 0.25 * (peak - floor)); let a = energy.findIndex(e => e > thr), b = energy.length - 1
  while (b > 0 && energy[b] <= thr) b--
  if (a < 0 || b - a + 1 < minFrames) return null
  return [Math.max(0, a - pad), Math.min(energy.length - 1, b + pad)]
}
/** من إشارة كاملة إلى ميزات الكلمة: قصّ الصمت ← MFCC (c1..c12 بدون c0) + Δ ← CMVN. يرجع null لو لا كلام. */
export function features(x) {
  const fe = frontEnd(x), ep = endpoints(fe.energy); if (!ep) return null
  const m = fe.mfcc.slice(ep[0], ep[1] + 1).map(f => f.slice(1))
  const d = deltas(m)
  return cmvn(m.map((f, i) => Float32Array.from([...f, ...d[i]])))
}
/** تغيير معدل العينات بالاستيفاء الخطي (لو كان الميكروفون 44.1k أو 48k). */
export function resample(x, from, to = SR) {
  if (from === to) return x
  const r = from / to, n = Math.floor(x.length / r), y = new Float32Array(n)
  for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; y[i] = x[k] * (1 - f) + (x[Math.min(k + 1, x.length - 1)]) * f }
  return y
}
