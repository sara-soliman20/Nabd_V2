// ─────────────────────────────────────────────────────────────
// كشف اللغة/الكتابة + العربيزي (Franco-Arabic: «3ayez», «7ar2», «ne2za»).
// الكتابة: arabic (حروف عربية) | arabizi (عربي بحروف لاتينية وأرقام) | english.
// العربيزي → عربي: نحوّل الكلمة إلى «هيكل صوامت» (skeleton) ونطابقه مع هياكل مفردات المحتوى (يحدث في engine.js).
// ─────────────────────────────────────────────────────────────
const AR = /[ء-ي]/g, LAT = /[a-z]/gi
export const hasArabic = s => /[ء-ي]/.test(s)
const STRONG = new Set(['3ayez', '3ayza', '3ayz', 'ezay', 'ezzay', 'ezai', 'izay', 'mish', 'msh', 'mesh', 'moush', 'ibni', 'ebni', 'bnty', 'binty', 'abouya', 'abooya', 'abuya', 'yaany', 'yani', 'dlw2ty', 'delwa2ty', 'dlwa2ty', 'dilwa2ty', 'kda', 'keda', 'kdh', 'leh', 'lehh', 'fen', 'mafeesh', 'mafish', 'mafesh', 'tayeb', 'ayz', 'ayza', 'ana', 'enta', 'enti', 'howa', 'heya', 'ahh', 'wallah', 'walahi', 'ya3ny', 'bta3', 'beta3', 'bta3y', 'shwaya', 'shewaya', 'awy', 'awi', 'gedan', 'geddan', 'sa3ed', 'sa3dny', 'se3dny', 'ase3d', 'ba2a', 'ba2y', 'el7a2ony', 'a7a', 'ya3m', 'ya', 'yala', 'yalla', 'ma3aya', 'ma3ak', 'e3mel', 'a3mel', 'a3ml', 'eh', 'eih', 'ehh', 'ayh', 'leih', 'fein', 'wein', 'shu', 'shlon', 'shlonak', 'wayn', 'aywa', 'ah', 'la2', 'laa', 'hya', 'hwa', 'dah', 'dee', 'dool', 'deh', 'doh'])
// أي كلمة فيها رقم عربيزي ملاصق لحرف (3ayez, 7ar2, ne2za) أو كلمة من القائمة القوية → عربيزي
export function looksArabizi(text) {
  const t = String(text).toLowerCase()
  if (hasArabic(t)) return false
  const words = t.split(/[^a-z0-9']+/).filter(Boolean)
  let hits = 0
  for (const w of words) { if (/[a-z][235679]|[235679][a-z]/.test(w) && !/^\d+(st|nd|rd|th|am|pm|mg|ml|min|mins|cm|kg)$/.test(w)) hits += 2; else if (STRONG.has(w)) hits += 1 }
  return hits >= 2 || (hits >= 1 && words.length <= 3)
}
/** اللغة التي سنردّ بها + نوع الكتابة. الرسالة الفارغة من الحروف تُرجع null (يُستخدم آخر لغة). */
export function detectLang(text) {
  const s = String(text || ''), a = (s.match(AR) || []).length, l = (s.match(LAT) || []).length
  if (!a && !l) return null
  if (a >= l) return { lang: 'ar', script: 'arabic' }
  return looksArabizi(s) ? { lang: 'ar', script: 'arabizi' } : { lang: 'en', script: 'latin' }
}

// ───────── هيكل الصوامت ─────────
const AR_CLASS = { ق: 'q', ك: 'q', ج: 'j', غ: 'x', خ: 'K', ش: 'S', س: 's', ص: 's', ث: 's', ت: 't', ط: 't', د: 'd', ض: 'd', ذ: 'z', ز: 'z', ظ: 'z', ح: 'H', ه: 'h', ع: '3', ب: 'b', ف: 'f', م: 'm', ن: 'n', ل: 'l', ر: 'r' }
/** الهيكل الصوتي لكلمة عربية (بعد التطبيع): نحذف حروف العلة والهمزة والتاء المربوطة/الهاء الأخيرة. */
export function arSkeleton(w) {
  let out = ''
  for (let i = 0; i < w.length; i++) { const c = w[i]; if (c === 'ه' && i === w.length - 1) continue; const k = AR_CLASS[c]; if (k) out += k }
  return out
}
/** كل الهياكل الممكنة لكلمة عربيزي (الرقم 2 قد يكون ق أو همزة، والهاء الأخيرة قد تُحذف). */
export function lzSkeletons(token) {
  let t = token.toLowerCase().replace(/[^a-z0-9]/g, '')
  t = t.replace(/sh/g, 'S').replace(/kh/g, 'K').replace(/gh/g, 'x').replace(/th/g, 's').replace(/dh/g, 'z').replace(/ch/g, 'S')
  const map = { b: 'b', t: 't', g: 'j', j: 'j', d: 'd', r: 'r', z: 'z', s: 's', f: 'f', q: 'q', k: 'q', l: 'l', m: 'm', n: 'n', h: 'h', p: 'b', v: 'f', c: 'q', x: 'q', S: 'S', K: 'K', 3: '3', 5: 'K', 6: 't', 7: 'H', 8: 'x', 9: 'q' }
  let outs = ['']
  for (const c of t) {
    if (c === '2') outs = outs.flatMap(o => [o + 'q', o])
    else if (map[c]) outs = outs.map(o => o + map[c])
  }
  const more = outs.filter(o => o.endsWith('h') && o.length > 3).map(o => o.slice(0, -1))
  return [...new Set([...outs, ...more])].filter(o => o.length >= 3)
}
/** تحويل عام (احتياطي) لكلمة عربيزي إلى حروف عربية، لتُستعمل مع n-gram الحروف لو لم نجد مطابقة. */
export function translit(token) {
  let t = token.toLowerCase().replace(/[^a-z0-9]/g, '')
  t = t.replace(/sh/g, 'ش').replace(/kh/g, 'خ').replace(/gh/g, 'غ').replace(/th/g, 'ث').replace(/aa/g, 'ا').replace(/(ee|ii)/g, 'ي').replace(/(oo|ou|uu)/g, 'و')
  const m = { b: 'ب', t: 'ت', g: 'ج', j: 'ج', d: 'د', r: 'ر', z: 'ز', s: 'س', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي', p: 'ب', v: 'ف', c: 'ك', x: 'كس', 2: 'ء', 3: 'ع', 5: 'خ', 6: 'ط', 7: 'ح', 8: 'غ', 9: 'ق' }
  let out = ''
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (m[c]) out += m[c]; else if (/[aeiou]/.test(c)) { if (i === 0) out += 'ا'; else if (i === t.length - 1 && c !== 'o') out += c === 'a' ? 'ه' : 'ي'; } else out += c }
  return out
}
