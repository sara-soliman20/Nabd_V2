import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useContent, tints } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
const tone = { critical: 'bg-burgundy text-white', urgent: 'bg-butter text-ink', minor: 'bg-mint text-safe' }
export default function FirstAidCard({ topic }) {
  const { sev, cat } = useContent(); const { L } = useLang()
  return (<Link to={`/library/${topic.id}`} className="card lift flex flex-col gap-3 group">
    <div className="flex items-center justify-between"><div className={`sticker ${tints[topic.category] || ''}`}>{topic.icon}</div>
      <span className={`tag ${tone[topic.severity]}`}>{sev(topic.severity)}</span></div>
    <h3 className="text-lg font-bold leading-snug">{topic.title}</h3>
    <p className="text-sm text-mauve flex-1">{topic.summary}</p>
    <div className="flex items-center justify-between text-sm"><span className="tag bg-blush/70 text-mauve">#{cat(topic.category)}</span>
      <span className="inline-flex items-center gap-1 font-bold text-burgundy">{L('اعرف التصرف', 'Learn what to do')}<ArrowRight size={16} className="rtl:rotate-180 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" /></span></div></Link>)
}
