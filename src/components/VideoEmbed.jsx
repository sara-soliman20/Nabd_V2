import { useState } from 'react'
import { Play } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
// لا يحمّل YouTube إلا بعد الضغط (أسرع وأكثر خصوصية). ملاحظة: التشغيل يحتاج إنترنت.
export default function VideoEmbed({ src, title }) {
  const { L } = useLang(); const [on, setOn] = useState(false)
  return (<div className="video-frame aspect-video">{on
    ? <iframe className="w-full h-full" src={src + (src.includes('?') ? '&' : '?') + 'autoplay=1'} title={title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    : <button onClick={() => setOn(true)} className="video-cover w-full h-full" aria-label={`${L('تشغيل', 'Play')}: ${title}`}>
      <span className="video-play"><Play size={30} fill="currentColor" /></span><span className="video-title">{title}</span></button>}</div>)
}
