import { createContext, useContext, useEffect, useMemo, useState } from 'react'
// لغة الواجهة (عربي / English). تُحفظ في المتصفح وتضبط اتجاه الصفحة (RTL/LTR) تلقائياً.
const KEY = 'nabd-lang'
const Ctx = createContext({ lang: 'ar', isAr: true, dir: 'rtl', L: (ar) => ar, setLang: () => {} })
const initial = () => { try { const s = localStorage.getItem(KEY); if (s === 'ar' || s === 'en') return s } catch { /* التخزين غير متاح */ } return 'ar' }
export function LangProvider({ children }) {
  const [lang, setLang] = useState(initial)
  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem(KEY, lang) } catch { /* التخزين غير متاح */ }
  }, [lang])
  const value = useMemo(() => ({ lang, setLang, isAr: lang === 'ar', dir: lang === 'ar' ? 'rtl' : 'ltr', L: (ar, en) => (lang === 'ar' ? ar : en ?? ar) }), [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useLang = () => useContext(Ctx)
