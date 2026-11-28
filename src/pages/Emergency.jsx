import { Link } from 'react-router-dom'
import { Phone, ChevronLeft, MessageCircle, Eye, ListChecks } from 'lucide-react'
import CprRhythm from '../components/CprRhythm.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import { useContent } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
const tones = ['t-rose', 't-sky', 't-butter', 't-mint', 't-lilac', 't-peach']
export default function Emergency() {
  const { L } = useLang(); const { numbers, callScript, sceneSafety } = useContent()
  return (<div className="max-w-3xl mx-auto p-4 space-y-5">
    <a href="tel:123" className="sos-big ring-pulse"><span className="sos-ic"><Phone size={26} aria-hidden="true" /></span>
      <span className="min-w-0 flex-1"><b className="block text-xl">{L('اتصل بالإسعاف 123', 'Call ambulance 123')}</b><span className="text-sm opacity-90">{L('اتصل أولاً ثم اتبع الخطوات بهدوء', 'Call first, then follow the steps calmly')}</span></span></a>
    <section className="space-y-2"><h2 className="font-bold px-1">{L('أرقام مهمة في مصر', 'Key numbers in Egypt')}</h2>
      <div className="grid grid-cols-2 gap-3">{numbers.map((n, i) => <a key={n.n} href={`tel:${n.n}`} className="num-card"><span className={`num-n ${tones[i % 6]}`}>{n.n}</span><b className="text-sm">{n.label}</b>{n.note && <span className="text-xs text-mauve leading-snug">{n.note}</span>}</a>)}</div></section>
    <section className="em-card"><h2 className="em-title"><MessageCircle size={18} className="text-burgundy" />{L('ماذا تقول عند الاتصال؟', 'What to say when you call')}</h2>
      <ol className="em-steps">{callScript.map((s, i) => <li key={i}><span className="em-n">{i + 1}</span><span>{s}</span></li>)}</ol></section>
    <section className="em-card"><h2 className="em-title"><Eye size={18} className="text-burgundy" />{L('أول دقائق عند وصولك لمصاب', 'Your first minutes at the scene')}</h2>
      <ol className="em-steps">{sceneSafety.map(([t, d], i) => <li key={t}><span className="em-n">{i + 1}</span><span><b>{t}:</b> {d}</span></li>)}</ol>
      <Link to="/assistant?tab=triage" className="btn mt-4 w-full justify-center"><ListChecks size={16} className="me-2" />{L('تقييم سريع بالأسئلة', 'Quick check by questions')}</Link></section>
    <CprRhythm /><MedicalDisclaimer /></div>)
}
