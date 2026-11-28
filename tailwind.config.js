const v = n => `rgb(var(--c-${n}) / <alpha-value>)`
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { burgundy: v('burgundy'), blush: v('blush'), cream: v('cream'), mauve: v('mauve'), ink: v('ink'), safe: v('safe'),
      mint: v('mint'), sky: v('sky'), lilac: v('lilac'), butter: v('butter'), peach: v('peach') },
    fontFamily: { sans: ['Cairo', 'Tajawal', 'sans-serif'] },
    borderRadius: { '4xl': '2rem' } } }
}
