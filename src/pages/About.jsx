import { Link } from 'react-router-dom'
import { BookOpen, Bot, Mic, ClipboardList, HeartPulse, ShieldAlert } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import { useLang } from '../i18n/LangContext.jsx'
export default function About() {
  const { L } = useLang()
  const items = [
    { icon: BookOpen, tone: 't-rose', title: L('مكتبة الإسعافات', 'First-aid library'), text: L('أهم الحالات: القلب والتنفس، الحساسية والوعي، النزيف والجروح، الحروق والحرارة، العظام والإصابات، التسمم واللدغات.', 'Key cases: heart and breathing, allergy and consciousness, bleeding and wounds, burns and heat, bones and injuries, poisoning and bites.') },
    { icon: Bot, tone: 't-lilac', title: L('مساعد ذكي', 'AI assistant'), text: L('نموذج لغة (LLM) صغير مبني ومدرَّب من الصفر، يفهم العامية المصرية ولهجات أخرى والإنجليزية، ويعمل داخل جهازك بدون إنترنت.', 'A small LLM built and trained from scratch. It understands Egyptian colloquial, other dialects and English, and runs on your device offline.') },
    { icon: Mic, tone: 't-sky', title: L('مساعد صوتي', 'Voice assistant'), text: L('تعرّف على الكلام مبني من الصفر (MFCC + DTW) يتدرب على صوتك.', 'Speech recognition built from scratch (MFCC + DTW) that learns your voice.') },
    { icon: ClipboardList, tone: 't-butter', title: L('اختبارات وأدوات', 'Quizzes and tools'), text: L('اختبارات قصيرة مع شرح، حقيبة إسعاف منزلية، أرقام الطوارئ في مصر ومؤشر إيقاع للإنعاش.', 'Short quizzes with explanations, a home first-aid kit, Egypt’s emergency numbers and a CPR rhythm guide.') },
  ]
  return (<div className="max-w-3xl mx-auto p-4 space-y-5">
    <section className="about-hero text-center space-y-3"><div className="flex justify-center"><Logo className="h-24 drop-shadow-xl" /></div>
      <h1 className="text-2xl font-bold">{L('عن نبض', 'About Nabd')}</h1>
      <p className="text-mauve leading-relaxed max-w-xl mx-auto">{L('نبض منصة مجانية تبسّط الإسعافات الأولية في خطوات واضحة بالعربية والإنجليزية، لتكون قادراً على التصرف بثقة في أول دقائق الطوارئ، وهي الأهم لإنقاذ الحياة.', 'Nabd is a free platform that turns first aid into clear steps in Arabic and English, so you can act with confidence in the first minutes of an emergency, which matter most.')}</p>
      <div className="flex justify-center gap-2 flex-wrap"><span className="chip"><HeartPulse size={14} className="me-1" />{L('مجانى', 'Free')}</span><span className="chip">{L('عربي · English', 'Arabic · English')}</span><span className="chip">{L('بدون إنترنت', 'Offline')}</span></div></section>
    <h2 className="text-lg font-bold px-1">{L('ماذا تقدم المنصة؟', 'What it offers')}</h2>
    <div className="grid sm:grid-cols-2 gap-3">{items.map(({ icon: Icon, tone, title, text }) => (
      <div key={title} className="about-card"><span className={`sticker !w-11 !h-11 ${tone}`}><Icon size={20} className="text-burgundy" /></span><div className="min-w-0"><h3 className="font-bold">{title}</h3><p className="text-sm text-mauve leading-relaxed mt-1">{text}</p></div></div>))}</div>
    <section className="about-notice"><ShieldAlert size={22} className="text-burgundy shrink-0" /><div><h2 className="font-bold">{L('تنبيه مهم', 'Important notice')}</h2><p className="text-sm leading-relaxed mt-1">{L('نبض للتوعية والتعليم فقط، ولا يغني عن الطبيب ولا عن تدريب عملي. ننصح بحضور دورة إسعافات أولية تطبيقية، خصوصاً للإنعاش القلبي الرئوي.', 'Nabd is for awareness and education only and does not replace a doctor or hands-on training. We recommend a practical first-aid course, especially for CPR.')}</p></div></section>
    <MedicalDisclaimer /><div className="text-center"><Link to="/library" className="btn">{L('تصفح المكتبة', 'Browse the library')}</Link></div></div>)
}
