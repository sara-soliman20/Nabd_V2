import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mic, MicOff, Volume2, VolumeX, Check, Trash2, Plus, ShieldAlert, Send } from 'lucide-react'
import { Mic as MicIn, micSupported } from '../asr/mic.js'
import { loadRecognizer, saveRecognizer } from '../asr/recognizer.js'
import { useChat } from '../nlp/useChat.js'
import { useLang } from '../i18n/LangContext.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import LiveVoice from '../components/LiveVoice.jsx'

// المساعد الصوتي: تعرّف على الكلام مبني من الصفر (MFCC + DTW) يتدرب على صوتك ولهجتك، ثم يمرر ما فهمه لشات LLM.
// كل عبارة: ما تقوله (بأي لغة/لهجة) ← النص الذي يُرسل لمحرك NLP.
const PHRASES = [
  ['burns', 'حرق', 'burn', 'اتحرقت بمية سخنة', 'I got a burn from hot water'],
  ['choking', 'اختناق', 'choking', 'حد بيتخنق ومش عارف يتنفس', 'someone is choking and cannot breathe'],
  ['bleeding', 'نزيف', 'bleeding', 'جرح غويط والدم مش بيقف', 'deep cut and the bleeding will not stop'],
  ['cpr', 'مش بيتنفس', 'not breathing', 'حد وقع ومش بيتنفس', 'someone collapsed and is not breathing'],
  ['fainting', 'إغماء', 'fainting', 'حد أغمي عليه ودايخ', 'someone fainted and is dizzy'],
  ['seizure', 'تشنج', 'seizure', 'حد بيتشنج وعينه قلبت', 'someone is having a seizure'],
  ['nosebleed', 'رعاف', 'nosebleed', 'مناخيري بتنزف دم', 'my nose is bleeding'],
  ['poison', 'تسمم', 'poisoning', 'الولد بلع مبيد', 'the child swallowed poison'],
  ['bite', 'لدغة عقرب', 'scorpion sting', 'عقرب لدغني', 'a scorpion stung me'],
  ['fracture', 'كسر', 'broken bone', 'وقع على ايده وفيه كسر', 'he fell and his arm looks broken'],
  ['heart', 'ألم في الصدر', 'chest pain', 'وجع جامد في صدري وعرقان', 'severe chest pain and sweating'],
  ['drowning', 'غرق', 'drowning', 'واحد بيغرق في البحر', 'someone is drowning in the sea'],
]
const TARGET = 3
const speak = (text, lang) => { try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/[*#_`>~]+/g, ' ').replace(/\s+/g, ' ')); u.lang = lang === 'en' ? 'en-US' : 'ar-EG'; u.rate = 1.02; speechSynthesis.speak(u) } catch { /* لا يوجد صوت */ } }

export default function Voice() {
  const { L, lang } = useLang()
  const [rec, setRec] = useState(loadRecognizer), [, force] = useState(0)
  const [mode, setMode] = useState('talk'), [listening, setListening] = useState(false), [level, setLevel] = useState([]), [target, setTarget] = useState(null)
  const [heard, setHeard] = useState(null), [tts, setTts] = useState(true), [custom, setCustom] = useState(''), [err, setErr] = useState(''), [note, setNote] = useState('')
  const micRef = useRef(null), recRef = useRef(rec), modeRef = useRef(mode), targetRef = useRef(target), ttsRef = useRef(tts)
  recRef.current = rec; modeRef.current = mode; targetRef.current = target; ttsRef.current = tts
  const chat = useChat(r => { if (ttsRef.current) speak(r.text, r.lang) })
  const chatRef = useRef(chat); chatRef.current = chat
  const phrases = useMemo(() => PHRASES.map(([id, ar, en, qa, qe]) => ({ id, say: L(ar, en), text: L(qa, qe) })), [lang])
  const customs = useMemo(() => rec.labels.filter(l => l.startsWith('custom:')).map(l => ({ id: l, say: l.slice(7), text: rec.t.find(x => x.label === l).text })), [rec, rec.t.length])
  const all = [...phrases, ...customs]
  const save = () => { saveRecognizer(recRef.current); force(n => n + 1) }

  const onUtterance = sig => {
    const r = recRef.current, tg = targetRef.current
    if (modeRef.current === 'train' && tg) {
      const ok = r.enroll(tg.id, tg.text, sig)
      setNote(ok ? L(`تم تسجيل «${tg.say}»`, `Recorded “${tg.say}”`) : L('لم أسمع كلاماً واضحاً، أعد المحاولة', 'I did not hear clear speech, try again')); save(); stop(); return
    }
    const res = r.recognize(sig)
    if (!res) { setHeard({ none: true }); return }
    setHeard(res)
    if (res.accepted) chatRef.current.send(res.text)
  }
  const start = async (tg = null) => {
    setErr(''); setNote(''); setHeard(null); setTarget(tg)
    if (!micSupported()) { setErr(L('الميكروفون غير متاح في هذا المتصفح.', 'The microphone is not available in this browser.')); return }
    const m = new MicIn({ onLevel: v => setLevel(l => [...l.slice(-39), v]), onUtterance, onError: e => { setErr(L('تعذر الوصول للميكروفون. اسمح بالإذن من إعدادات الجهاز.', 'Could not access the microphone. Allow the permission in device settings.')); setListening(false) } })
    micRef.current = m; await m.start(); if (m.running) setListening(true)
  }
  const stop = () => { micRef.current?.stop(); micRef.current = null; setListening(false); setLevel([]) }
  useEffect(() => () => micRef.current?.stop(), [])
  const enrolled = all.filter(p => rec.count(p.id) >= 1).length, st = useMemo(() => rec.selfTest(), [rec, rec.t.length])
  const last = chat.msgs[chat.msgs.length - 1]

  return (<div className="max-w-3xl mx-auto p-4 space-y-4 voice-page">
    <header className="text-center space-y-1"><div className="sticker mx-auto !w-16 !h-16 !text-4xl t-lilac">🎙️</div><h1 className="text-3xl font-bold">{L('المساعد الصوتي', 'Voice assistant')}</h1>
      <p className="text-mauve">{L('تعرّف على الكلام مبني من الصفر (استخراج MFCC + DTW) ويتدرب على صوتك، فيتعرف على العبارات التي سجّلتها بأي لهجة. هو لا يحوّل الكلام لنص، ومضبوط على صوتك. يعمل بدون إنترنت.', 'Speech recognition built from scratch (MFCC features + DTW) that learns your voice, so it recognizes the phrases you record, in any dialect. It is not speech-to-text, and it is tuned to your own voice. Works offline.')}</p></header>
    <div className="seg mx-auto flex justify-center" role="tablist">{[['talk', L('تكلّم', 'Talk')], ['train', L('درّب صوتك', 'Train your voice')], ['live', L('محادثة حرة', 'Free talk')]].map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} onClick={() => { stop(); setMode(k) }}>{l}</button>)}</div>
    <p className="card-flat text-sm flex gap-2"><ShieldAlert size={18} className="shrink-0 mt-0.5" aria-hidden="true" /><span>{L('صراحةً: هذا متعرّف على عبارات محدودة (مثل «حرق» أو «اختناق») بعد أن تسجّلها بصوتك. ليس تحويل كلام مفتوح إلى نص كامل، فهذا يحتاج آلاف الساعات من التسجيلات لتدريبه. لأي جملة طويلة اكتب في الشات.', 'To be honest: this recognises a limited set of phrases (like “burn” or “choking”) after you record them in your own voice. It is not open-ended dictation, which would need thousands of hours of recordings to train. For long sentences, type in the chat.')}</span></p>
    {err && <p role="alert" className="card-flat !bg-burgundy/10 text-burgundy font-bold">{err}</p>}

    {mode === 'talk' && <section className="card space-y-4 text-center">
      {enrolled === 0 ? <div className="space-y-3"><p>{L('لم تسجّل أي عبارة بعد. ابدأ بتدريب صوتك (دقيقتان تقريباً).', 'You have not recorded any phrase yet. Start by training your voice (about two minutes).')}</p><button className="btn" onClick={() => setMode('train')}>{L('درّب صوتك', 'Train your voice')}</button></div> : <>
        <button onClick={() => (listening ? stop() : start())} aria-pressed={listening} className={`mx-auto grid place-items-center w-28 h-28 rounded-full text-white shadow-xl transition ${listening ? 'bg-burgundy ring-pulse' : 'bg-gradient-to-br from-[#de5470] to-burgundy'}`} aria-label={listening ? L('إيقاف الاستماع', 'Stop listening') : L('ابدأ الاستماع', 'Start listening')}>{listening ? <MicOff size={40} /> : <Mic size={40} />}</button>
        <p className="font-bold">{listening ? L('أنا أسمعك… قل عبارة مما سجّلته', 'Listening… say one of your recorded phrases') : L('اضغط وتكلم', 'Tap and speak')}</p>
        <div className="meter" aria-hidden="true">{level.map((v, i) => <i key={i} style={{ height: `${Math.max(6, v * 100)}%` }} />)}</div>
        {heard && !heard.none && <div className={`rounded-2xl p-3 text-start ${heard.accepted ? 't-mint' : 't-butter'}`}>
          {heard.accepted ? <p className="flex items-center gap-2 font-bold"><Check size={18} aria-hidden="true" />{L('فهمت', 'Heard')}: «{heard.text}»</p> : <p>{L('لم أتأكد. أقرب عبارة', 'Not sure. Closest phrase')}: «{all.find(p => p.id === heard.label)?.say || heard.label}»</p>}
          <p className="text-xs text-mauve" dir="ltr">distance {heard.distance.toFixed(2)} · margin ×{heard.margin.toFixed(2)}</p></div>}
        {heard?.none && <p className="text-mauve">{L('لم أسمع كلاماً واضحاً.', 'I did not hear clear speech.')}</p>}
        <div className="flex items-center justify-center gap-2"><button className="chip" onClick={() => { setTts(!tts); if (tts) speechSynthesis?.cancel?.() }} aria-pressed={tts}>{tts ? <Volume2 size={14} className="me-1" aria-hidden="true" /> : <VolumeX size={14} className="me-1" aria-hidden="true" />}{tts ? L('نطق الرد: مفعّل', 'Spoken replies: on') : L('نطق الرد: متوقف', 'Spoken replies: off')}</button></div></>}
      {last && <div className="text-start space-y-2 border-t border-blush pt-3">{last.role === 'user' ? <p className="text-mauve animate-pulse">{chat.live || L('النموذج بيكتب...', 'The model is writing…')}</p>
        : <><p className="text-xs text-mauve">{L('الرد', 'Reply')}</p><p className="whitespace-pre-wrap leading-relaxed" dir={/[ء-ي]/.test(last.text) ? 'rtl' : 'ltr'}>{last.text.replace(/\*\*/g, '')}</p>{last.emergency && <a href="tel:123" className="btn w-full">🚨 {L('اتصل بالإسعاف 123', 'Call ambulance 123')}</a>}</>}</div>}
      <form onSubmit={e => { e.preventDefault(); const f = e.currentTarget.elements.q; chat.send(f.value); f.value = '' }} className="flex gap-2"><input name="q" className="input flex-1 !rounded-full" placeholder={L('أو اكتب هنا…', 'Or type here…')} aria-label={L('اكتب سؤالك', 'Type your question')} /><button className="btn !px-4" aria-label={L('إرسال', 'Send')}><Send size={18} className="rtl:-scale-x-100" /></button></form>
    </section>}

    {mode === 'live' && <LiveVoice />}

    {mode === 'train' && <section className="space-y-3">
      <div className="card space-y-2"><p className="text-sm">{L(`سجّل كل عبارة ${TARGET} مرات بصوتك العادي (بالعامية أو أي لهجة أو لغة). اضغط «سجّل» ثم قلها وسيتوقف التسجيل تلقائياً عند السكوت.`, `Record each phrase ${TARGET} times in your normal voice (colloquial, any dialect or language). Tap “Record”, say it, and recording stops automatically when you go quiet.`)}</p>
        <div className="bar"><i style={{ width: `${all.length ? enrolled / all.length * 100 : 0}%` }} /></div>
        <p className="text-xs text-mauve">{L(`${enrolled} من ${all.length} عبارة مسجّلة`, `${enrolled} of ${all.length} phrases recorded`)}{st.total > 0 && <> · {L('اختبار ذاتي لدقة صوتك', 'Self-test accuracy on your voice')}: <b>{Math.round(st.correct / st.total * 100)}%</b> ({st.correct}/{st.total})</>}</p>
        {listening && <div className="meter" aria-hidden="true">{level.map((v, i) => <i key={i} style={{ height: `${Math.max(6, v * 100)}%` }} />)}</div>}{note && <p className="font-bold text-safe" role="status">{note}</p>}</div>
      {all.map(p => { const n = rec.count(p.id), on = listening && target?.id === p.id
        return <div key={p.id} className="card !p-3 flex items-center gap-3"><div className="flex-1 min-w-0"><p className="font-bold truncate">{p.say}</p><p className="text-xs text-mauve truncate">→ {p.text}</p>
          <div className="flex gap-1 mt-1" aria-label={`${n}/${TARGET}`}>{Array.from({ length: Math.max(TARGET, n) }, (_, i) => <span key={i} className={`w-2.5 h-2.5 rounded-full ${i < n ? 'bg-burgundy' : 'bg-blush'}`} />)}</div></div>
          <button className={`btn !px-4 !min-h-[40px] ${on ? 'ring-pulse' : ''}`} onClick={() => (on ? stop() : (stop(), start(p)))} aria-label={`${L('سجّل', 'Record')} ${p.say}`}>{on ? L('أسمعك…', 'Listening…') : <><Mic size={16} aria-hidden="true" />{L('سجّل', 'Record')}</>}</button>
          {n > 0 && <button className="grid place-items-center w-10 h-10 rounded-full bg-blush/70 text-mauve" aria-label={L('حذف', 'Delete')} onClick={() => { rec.forget(p.id); save() }}><Trash2 size={16} /></button>}</div> })}
      <form className="card !p-3 flex gap-2 items-center" onSubmit={e => { e.preventDefault(); const v = custom.trim(); if (!v) return; setCustom(''); start({ id: `custom:${v}`, say: v, text: v }) }}>
        <input className="input flex-1" value={custom} onChange={e => setCustom(e.target.value)} placeholder={L('عبارة خاصة بك (النص الذي تريد إرساله للشات)', 'Your own phrase (the text sent to the chat)')} aria-label={L('عبارة خاصة', 'Custom phrase')} /><button className="btn !px-4" aria-label={L('إضافة وتسجيل', 'Add and record')}><Plus size={18} /></button></form>
      <button className="text-sm text-mauve underline" onClick={() => { if (confirm(L('حذف كل تسجيلاتك؟', 'Delete all your recordings?'))) { rec.forget(); save() } }}>{L('حذف كل التسجيلات', 'Delete all recordings')}</button>
    </section>}
    <p className="text-xs text-mauve text-center">{L('التسجيلات تُحفظ على جهازك فقط ولا تُرسل لأي مكان.', 'Recordings stay on your device only and are never sent anywhere.')} <Link to="/nlp" className="underline text-burgundy">{L('كيف يعمل؟', 'How does it work?')}</Link></p>
    <MedicalDisclaimer />
  </div>)
}
