// رسومات توضيحية أصلية من نبض (SVG). مبسّطة للتوضيح فقط؛ الخطوات المكتوبة هي المرجع.
import { useLang } from '../i18n/LangContext.jsx'
const EN = {"عمق 5–6 سم": "Depth 5–6 cm", "100–120 ضغطة/دقيقة": "100–120 compressions/min", "كعب اليد في منتصف الصدر": "Heel of hand on centre of chest", "1) 5 ضربات بين لوحي الكتف": "1) 5 blows between the shoulder blades", "2) 5 ضغطات للداخل ولأعلى": "2) 5 thrusts inwards and upwards", "فوق السرّة وتحت عظمة الصدر": "Above the navel, below the breastbone", "الرأس مائل قليلاً": "Head tilted slightly", "الركبة العليا مثنية": "Upper knee bent", "اليد تحت الخد": "Hand under the cheek", "رسم توضيحي مبسّط من نبض. اتبع الخطوات المكتوبة.": "A simplified Nabd illustration. Follow the written steps.", "وضع اليدين في منتصف الصدر والضغط 5 إلى 6 سم": "Hands on the centre of the chest, pressing 5 to 6 cm", "5 ضربات على الظهر ثم 5 ضغطات على البطن": "5 back blows then 5 abdominal thrusts", "وضع الإفاقة: المصاب على جنبه، الركبة العليا مثنية، الرأس مائل للخلف قليلاً": "Recovery position: on the side, upper knee bent, head tilted back slightly"}
const useTr = () => { const { lang } = useLang(); return s => (lang === 'en' ? EN[s] || s : s) }
const S = 'stroke-burgundy'
const T = ({ children, ...props }) => { const tr = useTr(); return <text textAnchor="middle" className="fill-ink" fontSize="12" fontFamily="Cairo, sans-serif" {...props}>{tr(children)}</text> }
function Cpr() {
  const tr = useTr()
  return (<svg viewBox="0 0 320 170" role="img" aria-label={tr("وضع اليدين في منتصف الصدر والضغط 5 إلى 6 سم")}>
    <line x1="10" y1="142" x2="310" y2="142" className="stroke-mauve" strokeWidth="2" opacity=".4" />
    <circle cx="50" cy="126" r="14" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <rect x="64" y="114" width="200" height="26" rx="13" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <circle cx="130" cy="114" r="5" className="fill-burgundy" />
    <line x1="130" y1="108" x2="130" y2="52" className={S} strokeWidth="9" strokeLinecap="round" />
    <line x1="130" y1="52" x2="215" y2="76" className={S} strokeWidth="16" strokeLinecap="round" opacity=".55" />
    <circle cx="118" cy="30" r="13" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <path d="M175 70 V108 M169 100 l6 8 l6 -8" fill="none" className="stroke-safe" strokeWidth="3" strokeLinecap="round" />
    <T x="215" y="96">عمق 5–6 سم</T><T x="250" y="30">100–120 ضغطة/دقيقة</T><T x="130" y="162">كعب اليد في منتصف الصدر</T></svg>)
}
function Choking() {
  const tr = useTr()
  return (<svg viewBox="0 0 360 170" role="img" aria-label={tr("5 ضربات على الظهر ثم 5 ضغطات على البطن")}>
    <circle cx="70" cy="40" r="14" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <line x1="72" y1="54" x2="105" y2="105" className="stroke-burgundy" strokeWidth="22" strokeLinecap="round" opacity=".35" />
    <circle cx="86" cy="78" r="8" className="fill-burgundy" /><path d="M64 62 l8 12 M58 70 l8 12" className="stroke-safe" strokeWidth="3" strokeLinecap="round" fill="none" />
    <T x="85" y="140">1) 5 ضربات بين لوحي الكتف</T>
    <circle cx="275" cy="38" r="14" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <rect x="258" y="54" width="34" height="62" rx="14" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <circle cx="275" cy="98" r="8" className="fill-burgundy" /><path d="M275 124 V104 M269 110 l6 -8 l6 8" className="stroke-safe" strokeWidth="3" strokeLinecap="round" fill="none" />
    <T x="275" y="140">2) 5 ضغطات للداخل ولأعلى</T><T x="275" y="158">فوق السرّة وتحت عظمة الصدر</T></svg>)
}
function Recovery() {
  const tr = useTr()
  return (<svg viewBox="0 0 320 150" role="img" aria-label={tr("وضع الإفاقة: المصاب على جنبه، الركبة العليا مثنية، الرأس مائل للخلف قليلاً")}>
    <circle cx="52" cy="72" r="16" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <rect x="66" y="56" width="170" height="34" rx="17" className="fill-blush stroke-burgundy" strokeWidth="2" />
    <path d="M45 92 q15 12 32 -4" fill="none" className={S} strokeWidth="5" strokeLinecap="round" />
    <path d="M200 90 L232 122 L252 100" fill="none" className={S} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="236" y1="68" x2="300" y2="68" className={S} strokeWidth="9" strokeLinecap="round" />
    <T x="52" y="40">الرأس مائل قليلاً</T><T x="232" y="142">الركبة العليا مثنية</T><T x="75" y="115">اليد تحت الخد</T></svg>)
}
const map = { cpr: Cpr, choking: Choking, fainting: Recovery, seizure: Recovery }
export default function Illustration({ id }) {
  const tr = useTr()
  const C = map[id]; if (!C) return null
  return (<figure className="card"><div className="max-w-md mx-auto"><C /></div>
    <figcaption className="text-xs text-mauve text-center mt-2">{tr("رسم توضيحي مبسّط من نبض. اتبع الخطوات المكتوبة.")}</figcaption></figure>)
}
export const hasIllustration = id => id in map
