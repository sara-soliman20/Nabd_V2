import { PlayCircle, ExternalLink, Wifi } from 'lucide-react'
import VideoEmbed from '../components/VideoEmbed.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import { PLAYLIST_ID, PLAYLIST_URL } from '../data/videos.js'
import { useLang } from '../i18n/LangContext.jsx'
export default function Videos() {
  const { L } = useLang()
  return (<div className="max-w-3xl mx-auto p-4 space-y-4 voice-page">
    <div className="flex items-center gap-3"><span className="sticker !w-11 !h-11 t-lilac"><PlayCircle size={22} className="text-burgundy" /></span><h1 className="text-2xl font-bold">{L('فيديوهات تعليمية', 'Learning videos')}</h1></div>
    <section className="video-info">
      <h2 className="font-bold">{L('«أساسيات الإسعافات الأولية»', '“First-aid basics”')}</h2>
      <div className="flex gap-2 flex-wrap"><span className="chip">{L('قناة إدراك · أحمد رمزي', 'Edrak channel · Ahmed Ramzy')}</span><span className="chip">{L('45 فيديو', '45 videos')}</span><span className="chip"><Wifi size={13} className="me-1" />{L('يحتاج إنترنت', 'Needs internet')}</span></div>
      <p className="text-xs text-mauve leading-relaxed">{L('تُعرض عبر مشغّل YouTube الرسمي والحقوق لأصحابها.', 'Played through the official YouTube player; rights belong to their owners.')}</p></section>
    <VideoEmbed src={`https://www.youtube-nocookie.com/embed/videoseries?list=${PLAYLIST_ID}`} title={L('تشغيل قائمة الكورس', 'Play the course playlist')} />
    <a href={PLAYLIST_URL} target="_blank" rel="noreferrer" className="btn w-full justify-center"><ExternalLink size={16} className="me-2" />{L('فتح القائمة على YouTube', 'Open the playlist on YouTube')}</a>
    <p className="about-notice text-sm">{L('الفيديوهات تكميلية، والمرجع في نبض هو صفحات الحالات.', 'The videos are supplementary; the topic pages are Nabd’s main content.')}</p><MedicalDisclaimer /></div>)
}
