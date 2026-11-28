import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useContent, tints } from '../i18n/useContent.js'
// صف رفيع للحالة: أيقونة + عنوان + وصف سطر واحد + سهم (بدل الكارت الطويل).
const dot = { critical: 'bg-burgundy', urgent: 'bg-amber-400', minor: 'bg-safe' }
export default function TopicRow({ topic }) {
  const { sev } = useContent()
  return (<Link to={`/library/${topic.id}`} className="row-tile group">
    <span className={`row-ico ${tints[topic.category] || ''}`}>{topic.icon}</span>
    <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><b className="truncate">{topic.title}</b><i className={`w-2 h-2 rounded-full shrink-0 ${dot[topic.severity] || 'bg-blush'}`} title={sev(topic.severity)} /></span>
      <span className="block text-xs text-mauve truncate">{topic.summary}</span></span>
    <ChevronLeft size={18} className="text-mauve shrink-0 ltr:rotate-180" aria-hidden="true" /></Link>)
}
