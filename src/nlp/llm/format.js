// تنسيق "الجواب" الذي يتعلّم النموذج توليده (بالعربية والإنجليزية)، وصيغة الأسئلة. يُستخدم في بناء بيانات التدريب وفي التوليد وفي فحص الأمانة.
import { sevLabel } from '../../data/content.js'
export const MAX_STEPS = 6
const W = {
  ar: { sev: 'الخطورة', call: ' - اتصل بالإسعاف 123 الآن', avoid: 'تجنب', sep: '؛ ' },
  en: { sev: 'Severity', call: ' - call the ambulance (123) now', avoid: 'Avoid', sep: '; ' },
}
/** نص الجواب القياسي لحالة (t بلغة lang): الخطورة + الخطوات + ما يُتجنب. */
export function answerText(t, lang = 'ar') {
  const w = W[lang]
  return [`${w.sev}: ${sevLabel(lang, t.severity)}${t.severity === 'critical' ? w.call : ''}`,
    ...t.steps.slice(0, MAX_STEPS).map((s, i) => `${i + 1}) ${s}`),
    ...(t.avoid?.length ? [`${w.avoid}: ${t.avoid.slice(0, 2).join(w.sep)}`] : [])].join('\n')
}
/** صيغ متعددة لسؤال عن الحالة بلهجات مختلفة (تدريب النموذج على اختلاف طريقة السؤال). */
export function questionVariants(t, lang = 'ar') {
  const ks = [...t.keywords, t.title], out = new Set([t.title, t.summary, ...t.signs])
  for (const k of ks) {
    out.add(k)
    if (lang === 'en') { out.add(`what to do for ${k}`); out.add(`help ${k}`); out.add(`my friend has ${k}`); out.add(`how do I treat ${k}`); out.add(`first aid for ${k}`); out.add(`emergency ${k}`) }
    else { out.add(`حد ${k}`); out.add(`اعمل ايه لو ${k}`); out.add(`ازاي اتصرف مع ${k}`); out.add(`عايز اسعاف اولي ل ${k}`)
      out.add(`شو اعمل اذا ${k}`); out.add(`شسوي اذا ${k}`); out.add(`كيف اتصرف مع ${k}`); out.add(`شنو نديرو ملي ${k}`) }
  }
  return [...out]
}
