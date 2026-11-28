// التقاط الميكروفون (متصفح/WebView): يعطي مستوى الصوت لحظياً ويقطّع الكلام تلقائياً (VAD بالطاقة) ثم يسلّم كل جملة كـ Float32Array بمعدل 16kHz.
import { SR, resample } from './dsp.js'
export const micSupported = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
export class Mic {
  /** onLevel(0..1) كل جزء صوتي، onUtterance(signal16k) عند انتهاء جملة، onError(e). */
  constructor({ onLevel, onUtterance, onError, silenceMs = 650, maxMs = 6000, minMs = 250, thr = 0.02 } = {}) { Object.assign(this, { onLevel, onUtterance, onError, silenceMs, maxMs, minMs, thr }); this.running = false }
  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } })
      const AC = window.AudioContext || window.webkitAudioContext; this.ctx = new AC(); await this.ctx.resume?.()
      const src = this.ctx.createMediaStreamSource(this.stream), proc = this.ctx.createScriptProcessor(2048, 1, 1), mute = this.ctx.createGain(); mute.gain.value = 0
      this.buf = []; this.speech = false; this.last = 0; this.t0 = 0; this.noise = 0.005
      proc.onaudioprocess = e => this.#chunk(new Float32Array(e.inputBuffer.getChannelData(0)))
      src.connect(proc); proc.connect(mute); mute.connect(this.ctx.destination); this.proc = proc; this.src = src; this.running = true
    } catch (e) { this.onError?.(e) }
  }
  #chunk(x) {
    if (!this.running) return
    let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]
    const rms = Math.sqrt(s / x.length), now = performance.now(), loud = rms > Math.max(this.thr, this.noise * 3)
    this.onLevel?.(Math.min(1, rms * 8))
    if (!this.speech) { this.noise = 0.95 * this.noise + 0.05 * rms; this.pre = [...(this.pre || []).slice(-3), x]; if (loud) { this.speech = true; this.t0 = now; this.last = now; this.buf = [...this.pre] } return }
    this.buf.push(x); if (loud) this.last = now
    if (now - this.last > this.silenceMs || now - this.t0 > this.maxMs) this.#flush(now - this.t0 - (now - this.last) > this.minMs)
  }
  #flush(ok) {
    const n = this.buf.reduce((a, b) => a + b.length, 0), all = new Float32Array(n); let o = 0; for (const b of this.buf) { all.set(b, o); o += b.length }
    this.buf = []; this.pre = []; this.speech = false
    if (ok) this.onUtterance?.(resample(all, this.ctx.sampleRate, SR))
  }
  /** يوقف التسجيل. */
  stop() { this.running = false; try { this.proc?.disconnect(); this.src?.disconnect() } catch { /* انتهى */ } this.stream?.getTracks().forEach(t => t.stop()); this.ctx?.close?.() }
}
