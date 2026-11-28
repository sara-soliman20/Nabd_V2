import VideoEmbed from '../components/VideoEmbed.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import { PLAYLIST_ID, PLAYLIST_URL } from '../data/videos.js'
import { useLang } from '../i18n/LangContext.jsx'
export default function Videos() {
  const { L } = useLang()
  return (<div className="max-w-4xl mx-auto p-4 space-y-4"><h1 className="text-3xl font-bold">{L('فيديوهات تعليمية', 'Learning videos')}</h1>
    <p className="text-mauve">{L('كورس «أساسيات الإسعافات الأولية» من قناة إدراك (أحمد رمزي)، 45 فيديو. تُعرض عبر مشغّل YouTube الرسمي والحقوق لأصحابها. التشغيل يحتاج إنترنت.', 'The “First-aid basics” course from the Edrak channel (Ahmed Ramzy), 45 videos, played through the official YouTube player; rights belong to their owners. Playback needs internet.')}</p>
    <VideoEmbed src={`https://www.youtube-nocookie.com/embed/videoseries?list=${PLAYLIST_ID}`} title={L('تشغيل قائمة الكورس', 'Play the course playlist')} />
    <a href={PLAYLIST_URL} target="_blank" rel="noreferrer" className="btn">{L('فتح القائمة على YouTube', 'Open the playlist on YouTube')}</a>
    <p className="text-sm text-mauve">{L('الفيديوهات تكميلية، والمرجع في نبض هو صفحات الحالات.', 'The videos are supplementary; the topic pages are Nabd’s main content.')}</p><MedicalDisclaimer /></div>)
}
