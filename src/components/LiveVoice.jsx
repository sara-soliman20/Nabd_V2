import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Volume2, VolumeX, ShieldAlert } from 'lucide-react'
import { useChat } from '../nlp/useChat.js'
import { useLang } from '../i18n/LangContext.jsx'

// محادثة صوتية حية: الميكروفون يفضل مفتوح طول الوقت. تقدري تقاطعيه وهو بيتكلم، وتكلميه وهو بيفكر.
// ملاحظة صدق: التعرف على الكلام هنا من المتصفح (غالباً يحتاج إنترنت) مش المتعرف المبني من الصفر.
const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null
const clean = t => String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/[*#_`>~]+/g, ' ').replace(/\s+/g, ' ').trim()
const words = t => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean)
// هل اللي سمعه الميكروفون هو صدى صوت الرد نفسه؟
const isEcho = (heard, spoken) => { const h = words(heard), s = new Set(words(spoken)); return h.length > 0 && h.filter(w => s.has(w)).length / h.length >= 0.6 }

export default function LiveVoice() {
  const { L } = useLang()
  const [on, setOn] = useState(false), [state, setState] = useState('idle'), [interim, setInterim] = useState(''), [err, setErr] = useState(''), [speakOn, setSpeakOn] = useState(true)
  const [lg, setLg] = useState('ar-EG'), [noAr, setNoAr] = useState(false)
  const onRef = useRef(false), recRef = useRef(null), speakRef = useRef(true), lgRef = useRef('ar-EG')
  const sendRef = useRef(null), busyRef = useRef(false), pendingRef = useRef(null), speakingRef = useRef(''), startRef = useRef(null)
  speakRef.current = speakOn; lgRef.current = lg

  const cancelSpeech = () => { speakingRef.current = ''; try { speechSynthesis.cancel() } catch { /* */ } }

  const dispatch = useCallback(q => {
    if (busyRef.current) { pendingRef.current = q; return }
    setState('thinking'); busyRef.current = true
    Promise.resolve(sendRef.current(q)).then(rp => { if (!rp) { busyRef.current = false; setState('listening') } })
  }, [])

  const onFinal = useCallback(q => {
    q = q.trim(); if (!q) return
    if (speakingRef.current) { if (isEcho(q, speakingRef.current)) return; cancelSpeech() } // مقاطعة: وقف الكلام واسمعها
    setInterim(''); dispatch(q)
  }, [dispatch])

  const listen = useCallback(() => {
    if (!onRef.current || !SR) return
    try { recRef.current?.abort() } catch { /* */ }
    const r = new SR(); recRef.current = r
    r.lang = lgRef.current; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1
    let fatal = false
    r.onstart = () => setState(s => (s === 'idle' ? 'listening' : s))
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) onFinal(t)
        else { if (speakingRef.current && !isEcho(t, speakingRef.current) && words(t).length >= 2) cancelSpeech(); setInterim(t) }
      }
    }
    r.onerror = e => {
      if (e.error === 'no-speech' || e.error === 'aborted') return
      fatal = true; onRef.current = false; setOn(false); setState('idle')
      setErr(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? L('اسمحي بالميكروفون من إعدادات المتصفح.', 'Allow the microphone in browser settings.')
        : e.error === 'network' ? L('التعرف على الكلام محتاج إنترنت.', 'Speech recognition needs internet.') : L('مشكلة في الميكروفون: ', 'Microphone problem: ') + e.error)
    }
    r.onend = () => { if (!fatal && onRef.current) setTimeout(listen, 150) } // كروم بيقفل الجلسة كل شوية، نفتحها تاني
    try { r.start() } catch { setTimeout(listen, 400) }
  }, [])
  startRef.current = listen

  const say = useCallback(reply => {
    busyRef.current = false
    if (pendingRef.current) { const q = pendingRef.current; pendingRef.current = null; dispatch(q); return } // اتكلمتي وهو بيفكر: رد على الأحدث
    const done = () => { speakingRef.current = ''; setState('listening') }
    if (!speakRef.current || !('speechSynthesis' in window)) return done()
    try {
      const en = reply.lang === 'en', text = clean(reply.text), u = new SpeechSynthesisUtterance(text)
      u.lang = en ? 'en-US' : 'ar-EG'; u.rate = 1.0
      const vs = speechSynthesis.getVoices(), v = vs.find(x => x.lang.toLowerCase().replace('_', '-').startsWith(en ? 'en' : 'ar'))
      if (v) u.voice = v; else if (!en) setNoAr(true)
      speechSynthesis.cancel(); speakingRef.current = text; setState('speaking')
      u.onend = done; u.onerror = done; speechSynthesis.speak(u)
    } catch { done() }
  }, [dispatch])

  const chat = useChat(say)
  sendRef.current = chat.send; busyRef.current = busyRef.current && chat.busy ? true : busyRef.current

  const toggle = () => {
    if (on) { onRef.current = false; setOn(false); setState('idle'); setInterim(''); pendingRef.current = null; busyRef.current = false; cancelSpeech(); try { recRef.current?.abort() } catch { /* */ } return }
    setErr(''); setNoAr(false); onRef.current = true; setOn(true); setState('listening'); listen()
  }
  const switchLang = () => { const n = lg === 'ar-EG' ? 'en-US' : 'ar-EG'; setLg(n); lgRef.current = n; if (onRef.current) listen() }
  useEffect(() => () => { onRef.current = false; try { recRef.current?.abort() } catch { /* */ } try { speechSynthesis.cancel() } catch { /* */ } }, [])

  const last = chat.msgs[chat.msgs.length - 1]
  const label = { idle: L('اضغطي وابدئي الكلام', 'Tap and start talking'), listening: L('بسمعك… اتكلمي', 'Listening… speak'), thinking: L('بفكر…', 'Thinking…'), speaking: L('برد… وتقدري تقاطعيني', 'Replying… you can interrupt me') }[state]
  if (!SR) return <section className="card space-y-2 text-center"><ShieldAlert className="mx-auto" aria-hidden="true" /><p>{L('المتصفح أو نسخة الـ APK دي مش بتدعم التعرف على الكلام. جرّبي Chrome أو Edge، أو اكتبي في الشات.', 'This browser or APK build does not support speech recognition. Try Chrome or Edge, or type in the chat.')}</p></section>

  return (<section className="card space-y-4 text-center">
    <p className="text-xs text-mauve">{L('محادثة حية: الميكروفون مفتوح طول الوقت، تقدري تقاطعيني أو تتكلمي وأنا بفكر. الأفضل سماعة عشان الصدى. التعرف على الكلام بيحتاج إنترنت.', 'Live conversation: the mic stays open, you can interrupt me or talk while I think. Headphones work best. Speech recognition needs internet.')}</p>
    <button onClick={toggle} aria-pressed={on} className={`mx-auto grid place-items-center w-28 h-28 rounded-full text-white shadow-xl transition ${on ? 'bg-burgundy ring-pulse' : 'bg-gradient-to-br from-[#de5470] to-burgundy'}`} aria-label={on ? L('إنهاء المحادثة', 'End conversation') : L('ابدأ المحادثة', 'Start conversation')}>{on ? <MicOff size={40} /> : <Mic size={40} />}</button>
    <p className="font-bold" role="status">{label}</p>
    {interim && <p className="rounded-2xl p-3 t-butter" dir="auto">«{interim}»</p>}
    {err && <p role="alert" className="card-flat !bg-burgundy/10 text-burgundy font-bold">{err}</p>}
    {noAr && <p className="card-flat text-sm">{L('جهازك مفيهوش صوت عربي للنطق. جربي Microsoft Edge (فيه أصوات عربية طبيعية) أو ضيفي صوت عربي من إعدادات ويندوز > Speech.', 'No Arabic voice found on this device. Try Microsoft Edge (natural Arabic voices) or add one in Windows Settings > Speech.')}</p>}
    <div className="flex items-center justify-center gap-2 flex-wrap">
      <button className="chip" onClick={() => { setSpeakOn(!speakOn); if (speakOn) cancelSpeech() }} aria-pressed={speakOn}>{speakOn ? <Volume2 size={14} className="me-1" aria-hidden="true" /> : <VolumeX size={14} className="me-1" aria-hidden="true" />}{speakOn ? L('نطق الرد: مفعّل', 'Spoken replies: on') : L('نطق الرد: متوقف', 'Spoken replies: off')}</button>
      <button className="chip" onClick={switchLang}>{lg === 'ar-EG' ? 'العربية (مصر)' : 'English'}</button></div>
    {last && last.role !== 'user' && <div className="text-start space-y-2 border-t border-blush pt-3"><p className="whitespace-pre-wrap leading-relaxed" dir={/[ء-ي]/.test(last.text) ? 'rtl' : 'ltr'}>{last.text.replace(/\*\*/g, '')}</p>{last.emergency && <a href="tel:123" className="btn w-full">🚨 {L('اتصلي بالإسعاف 123', 'Call ambulance 123')}</a>}</div>}
  </section>)
}
