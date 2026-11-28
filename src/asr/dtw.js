// المرحلة 2: مطابقة الزمن الديناميكية (Dynamic Time Warping) — تقارن كلمتين مهما اختلفت سرعة النطق.
// D[i][j] = d(i,j) + min(D[i-1][j], D[i][j-1], D[i-1][j-1])  مع نطاق Sakoe-Chiba لتقليل الحساب ومنع الالتواء المبالغ فيه.
const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d } return Math.sqrt(s) }
export function dtw(A, B, band = 0.35) {
  const n = A.length, m = B.length; if (!n || !m) return Infinity
  if (Math.max(n, m) / Math.min(n, m) > 2.6) return Infinity                      // أطوال مختلفة جداً: ليست نفس الكلمة
  const w = Math.max(Math.ceil(band * Math.max(n, m)), Math.abs(n - m) + 2)
  let prev = new Float64Array(m + 1).fill(Infinity), cur = new Float64Array(m + 1); prev[0] = 0
  for (let i = 1; i <= n; i++) {
    cur.fill(Infinity)
    const lo = Math.max(1, i - w), hi = Math.min(m, i + w)
    for (let j = lo; j <= hi; j++) cur[j] = dist(A[i - 1], B[j - 1]) + Math.min(prev[j], cur[j - 1], prev[j - 1])
    ;[prev, cur] = [cur, prev]
  }
  return prev[m] / (n + m)                                                         // نطبّع بطول المسار
}
