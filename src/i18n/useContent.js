import { useMemo } from 'react'
import { useLang } from './LangContext.jsx'
import { getTopics, getQuiz, getTriage, getKit, getNumbers, catLabel, sevLabel, categories, categoryIcons } from '../data/content.js'
// كل المحتوى بلغة الواجهة الحالية.
export const tints = { 'القلب والتنفس': 't-rose', 'الحساسية والوعي': 't-lilac', 'النزيف والجروح': 't-peach', 'الحروق والحرارة': 't-butter', 'العظام والإصابات': 't-sky', 'التسمم واللدغات': 't-mint' }
export function useContent() {
  const { lang } = useLang()
  return useMemo(() => ({ lang, topics: getTopics(lang), quiz: getQuiz(lang), triage: getTriage(lang), kit: getKit(lang), ...getNumbers(lang), categories, categoryIcons, cat: c => catLabel(lang, c), sev: s => sevLabel(lang, s) }), [lang])
}
