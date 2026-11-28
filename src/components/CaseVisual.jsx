import { Phone, CheckCircle2, XCircle } from 'lucide-react'
import { tints } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
// "الخلاصة المصورة": ملخص بصري لكل حالة مبني من بيانات الحالة نفسها (لا محتوى مضاف).
export default function CaseVisual({ t }) {
  const { L } = useLang()
  const tiles = [
    { Icon: Phone, label: L('متى تتصل بـ 123', 'When to call 123'), text: t.callWhen?.[0] || L('لو الحالة خطيرة أو لست متأكداً', 'If it looks serious or you are not sure'), cls: 'bg-burgundy text-white' },
    { Icon: CheckCircle2, label: L('أول تصرف', 'First action'), text: t.steps?.[0], cls: 't-mint text-ink' },
    { Icon: XCircle, label: L('أهم تحذير', 'Key warning'), text: t.avoid?.[0], cls: 't-butter text-ink' }].filter(x => x.text)
  return (<section aria-label={L('الخلاصة المصورة', 'Visual summary')} className="space-y-3">
    <div className={`hero p-5 flex items-center gap-4`}><span className={`sticker !w-20 !h-20 !text-5xl ${tints[t.category] || ''}`} aria-hidden="true">{t.icon}</span>
      <div><p className="text-sm text-mauve">{L('الخلاصة المصورة', 'Visual summary')}</p><p className="font-bold">{t.summary}</p></div></div>
    <div className="grid sm:grid-cols-3 gap-3">{tiles.map(({ Icon, label, text, cls }) => <div key={label} className={`rounded-3xl p-4 ${cls}`}>
      <div className="flex items-center gap-2 font-bold mb-1"><Icon size={22} aria-hidden="true" />{label}</div><p className="text-sm leading-relaxed">{text}</p></div>)}</div></section>)
}
