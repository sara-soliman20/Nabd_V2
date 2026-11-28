// اختبارات التعرف على الكلام المبني من الصفر. الإشارات هنا اصطناعية (نغمات متغيرة التردد + ضوضاء) لأن الاختبار لا يملك تسجيلات بشرية؛
// تتحقق من صحة الـ DSP والـ DTW والمتعرف، لا من دقة التعرف على أصوات بشر حقيقية (تلك تُقاس داخل التطبيق بعد التسجيل).
import test from 'node:test'
import assert from 'node:assert/strict'
import { fft, melBank, frontEnd, features, deltas, cmvn, endpoints, resample, SR } from '../src/asr/dsp.js'
import { dtw } from '../src/asr/dtw.js'
import { Recognizer } from '../src/asr/recognizer.js'

let seed = 1; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
const noise = a => (rnd() * 2 - 1) * a
/** «كلمة» اصطناعية: مقاطع نغمية بترددات (مسار formant) مختلفة. speed = سرعة النطق، amp = ارتفاع الصوت. */
function word(tracks, { speed = 1, amp = 0.5, noiseAmp = 0.01, lead = 0.25, tail = 0.25 } = {}) {
  const out = []; const gap = n => { for (let i = 0; i < n; i++) out.push(noise(noiseAmp)) }
  gap(Math.floor(lead * SR)); let ph = 0
  for (const [f0, f1, dur] of tracks) {
    const n = Math.floor(dur / speed * SR)
    for (let i = 0; i < n; i++) { const f = f0 + (f1 - f0) * i / n, env = Math.min(1, i / 400, (n - i) / 400); ph += 2 * Math.PI * f / SR; out.push(amp * env * (Math.sin(ph) + 0.5 * Math.sin(2 * ph)) + noise(noiseAmp)) }
  }
  gap(Math.floor(tail * SR)); return Float32Array.from(out)
}
const WORDS = {
  a: [[300, 700, 0.18], [700, 1500, 0.18], [1500, 900, 0.2]], b: [[1800, 400, 0.25], [400, 400, 0.2], [400, 1800, 0.15]],
  c: [[500, 500, 0.2], [2200, 2200, 0.25], [500, 500, 0.15]], d: [[900, 1200, 0.15], [1200, 2500, 0.25], [2500, 900, 0.2]], e: [[250, 250, 0.3], [1000, 2000, 0.15], [2000, 300, 0.2]],
}
const vary = () => ({ speed: 0.85 + rnd() * 0.3, amp: 0.2 + rnd() * 0.6, noiseAmp: 0.005 + rnd() * 0.02 })

test('FFT يطابق التحويل المباشر DFT', () => {
  const n = 64, x = Array.from({ length: n }, () => rnd() - 0.5), re = Float64Array.from(x), im = new Float64Array(n); fft(re, im)
  for (const k of [0, 3, 10, 31]) { let r = 0, i = 0; for (let t = 0; t < n; t++) { r += x[t] * Math.cos(2 * Math.PI * k * t / n); i -= x[t] * Math.sin(2 * Math.PI * k * t / n) } assert.ok(Math.abs(r - re[k]) < 1e-9 && Math.abs(i - im[k]) < 1e-9, `bin ${k}`) }
})
test('نغمة 1000Hz تظهر في المرشح Mel الصحيح وتبقى الإطارات بالعدد المتوقع', () => {
  const x = Float32Array.from({ length: SR }, (_, i) => Math.sin(2 * Math.PI * 1000 * i / SR)), fe = frontEnd(x)
  assert.equal(fe.mfcc.length, 1 + Math.floor((SR - 400) / 160)); assert.equal(fe.mfcc[0].length, 13)
  const bank = melBank(), peakBin = Math.round(1000 * 512 / SR), best = bank.map((r, i) => [r[peakBin], i]).sort((a, b) => b[0] - a[0])[0][1]
  const lm = fe.logmel[10], top = lm.indexOf(Math.max(...lm)); assert.ok(Math.abs(top - best) <= 1, `mel ${top} vs ${best}`)
})
test('CMVN يعطي متوسطاً صفرياً وتبايناً 1، والمشتقات صفر لإشارة ثابتة', () => {
  const F = Array.from({ length: 30 }, () => Float32Array.from([rnd() * 5 + 3, rnd() * 2 - 9])), N = cmvn(F)
  for (let d = 0; d < 2; d++) { const m = N.reduce((a, f) => a + f[d], 0) / 30, v = N.reduce((a, f) => a + (f[d] - m) ** 2, 0) / 30; assert.ok(Math.abs(m) < 1e-5 && Math.abs(v - 1) < 1e-3) }
  const D = deltas(Array.from({ length: 10 }, () => Float32Array.from([2, 2]))); assert.ok(D.every(f => f[0] === 0))
})
test('كشف الكلام يقصّ الصمت ويرفض الضوضاء الصرفة', () => {
  const w = word(WORDS.a, { lead: 0.5, tail: 0.5 }), ep = endpoints(frontEnd(w).energy); assert.ok(ep)
  const dur = (ep[1] - ep[0]) * 0.01; assert.ok(dur > 0.4 && dur < 0.95, `duration ${dur}`)
  assert.equal(features(Float32Array.from({ length: SR }, () => noise(0.01))), null)
})
test('DTW: نفس الكلمة بسرعات مختلفة أقرب من كلمة أخرى', () => {
  const A = features(word(WORDS.a)), A2 = features(word(WORDS.a, { speed: 1.2 })), B = features(word(WORDS.b))
  assert.ok(dtw(A, A2) < dtw(A, B) * 0.7, `${dtw(A, A2)} vs ${dtw(A, B)}`); assert.ok(dtw(A, A) < 1e-9)
})
test('المتعرف: دقة ≥ 90% على 5 كلمات اصطناعية بتغيّر في السرعة والارتفاع والضوضاء، ويرفض الضوضاء', () => {
  const r = new Recognizer(); for (const [k, tr] of Object.entries(WORDS)) for (let i = 0; i < 3; i++) assert.ok(r.enroll(k, `text-${k}`, word(tr, vary())))
  let ok = 0, n = 0; for (const [k, tr] of Object.entries(WORDS)) for (let i = 0; i < 6; i++) { const res = r.recognize(word(tr, vary())); n++; if (res?.accepted && res.label === k) ok++ }
  assert.ok(ok / n >= 0.9, `accuracy ${ok}/${n}`)
  const junk = r.recognize(word([[3500, 3500, 0.4], [60, 60, 0.3]], { amp: 0.5 })); assert.ok(!junk || !junk.accepted, 'يجب رفض صوت غريب')
  assert.equal(r.recognize(Float32Array.from({ length: SR }, () => noise(0.01))), null)
})
test('الحفظ والاسترجاع (JSON) يعطي نفس القرار', () => {
  const r = new Recognizer(); for (const [k, tr] of Object.entries(WORDS)) for (let i = 0; i < 2; i++) r.enroll(k, k, word(tr, vary()))
  const r2 = Recognizer.fromJSON(JSON.parse(JSON.stringify(r.toJSON()))), s = word(WORDS.c, vary())
  assert.equal(r.recognize(s).label, r2.recognize(s).label)
})
test('إعادة العينات 48k→16k تحفظ التردد', () => {
  const x = Float32Array.from({ length: 48000 }, (_, i) => Math.sin(2 * Math.PI * 440 * i / 48000)), y = resample(x, 48000, 16000)
  assert.equal(y.length, 16000); let z = 0; for (let i = 1; i < y.length; i++) if (y[i - 1] < 0 && y[i] >= 0) z++; assert.ok(Math.abs(z - 440) <= 2)
})
