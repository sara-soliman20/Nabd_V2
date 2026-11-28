import { Link } from 'react-router-dom'
import { Bot, ClipboardList, ShieldPlus, Activity, Mic, Sparkles, WifiOff, Languages } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import EmergencyCard from '../components/EmergencyCard.jsx'
import FirstAidCard from '../components/FirstAidCard.jsx'
import { useContent, tints } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
const ids = ['cpr', 'choking', 'severe-bleeding', 'heart-attack', 'stroke', 'burns']
export default function Home() {
  const { L } = useLang(); const { topics, categories, categoryIcons, cat, numbers } = useContent()
  const featured = ids.map(id => topics.find(t => t.id === id))
  const features = [
    { to: '/assistant', icon: Bot, tint: 't-rose', title: L('المساعد الذكي', 'AI assistant'), text: L('اوصف الحالة بالعامية أو بأي لغة، ويرد عليك نموذج LLM مبني من الصفر.', 'Describe the situation in any dialect or language; an LLM built from scratch answers.') },
    { to: '/voice', icon: Mic, tint: 't-lilac', title: L('المساعد الصوتي', 'Voice assistant'), text: L('تعرّف على الكلام مبني من الصفر ويعمل بدون إنترنت.', 'Speech recognition built from scratch, working offline.') },
    { to: '/quiz', icon: ClipboardList, tint: 't-butter', title: L('اختبر معلوماتك', 'Test yourself'), text: L('أسئلة قصيرة مع شرح لكل إجابة.', 'Short questions with an explanation for every answer.') },
    { to: '/kit', icon: ShieldPlus, tint: 't-mint', title: L('حقيبة الإسعاف', 'First-aid kit'), text: L('قائمة متابعة لتجهيز حقيبة منزلية.', 'A checklist for building a home kit.') },
    { to: '/emergency', icon: Activity, tint: 't-sky', title: L('إيقاع الإنعاش', 'CPR rhythm'), text: L('مؤشر صوتي ومرئي يضبط سرعة الضغطات.', 'An audio-visual beat that sets the compression pace.') },
  ]
  return (<div className="max-w-6xl mx-auto p-4 space-y-10">
    <section className="hero p-6 md:p-10 grid md:grid-cols-2 gap-8 items-center">
      <div className="space-y-4 relative z-10">
        <div className="flex gap-2 flex-wrap"><span className="tag bg-white text-burgundy shadow-sm"><WifiOff size={13} aria-hidden="true" />{L('يعمل بدون إنترنت', 'Works offline')}</span><span className="tag bg-white text-burgundy shadow-sm"><Languages size={13} aria-hidden="true" />{L('عربي · English', 'Arabic · English')}</span><span className="tag bg-white text-burgundy shadow-sm"><Sparkles size={13} aria-hidden="true" />{L('ذكاء مبني من الصفر', 'AI built from scratch')}</span></div>
        <h1 className="text-3xl md:text-5xl font-bold leading-snug">{L(<>في اللحظات الطارئة، <span className="hl text-burgundy">المعرفة</span> قد تنقذ حياة.</>, <>In an emergency, <span className="hl text-burgundy">knowing what to do</span> can save a life.</>)}</h1>
        <p className="max-w-xl text-xl md:text-2xl font-bold text-burgundy leading-relaxed">{L('«وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا»', '“Whoever saves a life, it is as if he saved all of mankind.”')}</p>
        <p className="max-w-xl text-mauve">{L('نبض يشرح الإسعافات الأولية بخطوات بسيطة ومرتبة، من الإنعاش القلبي والاختناق إلى الحروق والكسور واللدغات.', 'Nabd explains first aid in simple, ordered steps, from CPR and choking to burns, fractures and bites.')}</p>
        <div className="flex gap-3 flex-wrap"><Link to="/library" className="btn">{L('ابدأ الآن', 'Get started')}</Link><Link to="/assistant" className="btn-soft bg-white text-burgundy border border-burgundy/30">{L('اسأل المساعد', 'Ask the assistant')}</Link></div></div>
      <div className="flex justify-center relative z-10"><Logo className="w-full max-w-xs drop-shadow-xl" /></div>
    </section>
    <EmergencyCard />
    <section><h2 className="text-2xl font-bold mb-4">{L('أهم الحالات التي يجب أن تعرفها', 'The cases everyone should know')}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{featured.map(t => <FirstAidCard key={t.id} topic={t} />)}</div></section>
    <section><h2 className="text-2xl font-bold mb-4">{L('تصفح حسب النوع', 'Browse by type')}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{categories.map(c => (
        <Link key={c} to={`/library?cat=${encodeURIComponent(c)}`} className={`card lift text-center space-y-1 ${tints[c]}`}><div className="text-4xl">{categoryIcons[c]}</div>
          <div className="font-bold">{cat(c)}</div><div className="text-sm text-mauve">{topics.filter(t => t.category === c).length} {L('حالات', 'topics')}</div></Link>))}</div></section>
    <section><h2 className="text-2xl font-bold mb-4">{L('أدوات تساعدك', 'Tools to help you')}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">{features.map(({ to, icon: Icon, tint, title, text }) => (
        <Link key={to} to={to} className="card lift space-y-2"><span className={`sticker !w-12 !h-12 !text-xl ${tint}`}><Icon className="text-burgundy" size={22} /></span><h3 className="font-bold">{title}</h3><p className="text-sm text-mauve">{text}</p></Link>))}</div></section>
    <section><h2 className="text-2xl font-bold mb-4">{L('أرقام الطوارئ في مصر', 'Emergency numbers in Egypt')}</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">{numbers.map(n => (
        <a key={n.n} href={`tel:${n.n}`} className="card lift text-center"><div className="text-3xl font-bold text-burgundy">{n.n}</div><div className="font-semibold">{n.label}</div></a>))}</div></section>
  </div>)
}