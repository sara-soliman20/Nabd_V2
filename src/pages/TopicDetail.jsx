import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Phone } from 'lucide-react'
import Illustration from '../components/Illustrations.jsx'
import VideoEmbed from '../components/VideoEmbed.jsx'
import { topicVideos } from '../data/videos.js'
import CaseVisual from '../components/CaseVisual.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import CprRhythm from '../components/CprRhythm.jsx'
import { useContent, tints } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
const List = ({ title, items, ordered, tone }) => items?.length ? (<section className={`card ${tone || ''}`}><h2 className="text-xl font-bold mb-3">{title}</h2>
  {ordered ? <ol className="space-y-3">{items.map((s, i) => <li key={i} className="flex gap-3"><span className="stage-n !w-7 !h-7 !text-xs !rounded-full mt-0.5">{i + 1}</span><span>{s}</span></li>)}</ol>
    : <ul className="list-disc ps-6 space-y-2 marker:text-burgundy">{items.map((s, i) => <li key={i}>{s}</li>)}</ul>}</section>) : null
export default function TopicDetail() {
  const { L } = useLang(); const { topics, cat } = useContent()
  const { id } = useParams(); const t = topics.find(x => x.id === id)
  if (!t) return <div className="p-8 text-center"><p>{L('الحالة غير موجودة.', 'Topic not found.')}</p><Link className="btn mt-4" to="/library">{L('العودة للمكتبة', 'Back to library')}</Link></div>
  const related = topics.filter(x => x.category === t.category && x.id !== t.id)
  return (<div className="max-w-3xl mx-auto p-4 space-y-4"><Link to="/library" className="inline-flex items-center gap-1 text-burgundy font-bold"><ArrowRight size={16} className="rotate-180 rtl:rotate-0" aria-hidden="true" />{L('العودة للمكتبة', 'Back to library')}</Link>
    <div className="flex items-center gap-3"><span className={`sticker ${tints[t.category] || ''}`}>{t.icon}</span><div><span className="tag bg-blush/70 text-mauve">#{cat(t.category)}</span><h1 className="text-3xl font-bold leading-tight">{t.title}</h1></div></div>
    <CaseVisual t={t} />
    <Illustration id={t.id} />
    {t.severity === 'critical' && <div className="card !bg-burgundy !text-white !border-0 flex items-center justify-between gap-3 flex-wrap">
      <b>{L('حالة طوارئ: اتصل بالإسعاف أولاً', 'Emergency: call the ambulance first')}</b><a href="tel:123" className="inline-flex items-center gap-2 rounded-full bg-white text-burgundy px-5 py-2 font-bold"><Phone size={16} aria-hidden="true" />{L('اتصل 123', 'Call 123')}</a></div>}
    <List title={L('العلامات والأعراض', 'Signs and symptoms')} items={t.signs} /><List title={L('متى تكون الحالة خطيرة؟', 'When is it serious?')} items={t.danger} tone="t-rose" />
    <List title={L('خطوات الإسعافات الأولية', 'First-aid steps')} items={t.steps} ordered /><List title={L('تصرفات يجب تجنبها', 'What to avoid')} items={t.avoid} tone="t-butter" />
    <List title={L('متى تطلب المساعدة الطبية؟', 'When to get medical help')} items={t.callWhen} />
    {t.tool === 'rhythm' && <CprRhythm />}
    {related.length > 0 && <section className="space-y-2"><h2 className="text-xl font-bold">{L('حالات أخرى في نفس القسم', 'More in this category')}</h2>
      <div className="flex gap-2 flex-wrap">{related.map(r => <Link key={r.id} to={`/library/${r.id}`} className="chip">{r.icon} {r.title}</Link>)}</div></section>}
    {(topicVideos[t.id] || []).map(v => <VideoEmbed key={v.id} src={`https://www.youtube-nocookie.com/embed/${v.id}`} title={v.title} />)}
    <MedicalDisclaimer /></div>)
}
