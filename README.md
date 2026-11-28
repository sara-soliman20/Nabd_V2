# نبض · Nabd — الإسعافات الأولية (عربي + English)

تطبيق React + Vite + Tailwind + Capacitor. **لا يعتمد على أي خدمة خارجية (لا Gemini ولا خادم)**؛ كل شيء يعمل داخل الجهاز بدون إنترنت.

## المكونات
- **الواجهة** ثنائية اللغة (زر EN/عربي) بستايل كوري باستيل. المحتوى: `src/data/topics.js` (عربي) + `topics.en.js` (إنجليزي) — راجعه مع مختص قبل النشر.
- **محرك NLP من الصفر** (`src/nlp`): كشف اللغة والعربيزي، تطبيع، تجذيع، معجم لهجات (مصري/خليجي/شامي/مغاربي)، TF-IDF، Naive Bayes، n-gram حروف، تصحيح إملائي. عبارات لهجات جديدة تُضاف في `src/data/keywords.extra.js` بدون إعادة تدريب.
- **LLM من الصفر** (`src/nlp/llm`, `llm/train.py`): Transformer صغير بـ numpy مع BPE، يكتب الرد، وبعده فحص أمانة يرفض أي سطر لا يطابق المكتبة (ويرجع للقالب).
- **التعرف على الكلام من الصفر** (`src/asr`): MFCC + DTW يتدرب على صوتك لعبارات محدودة. ليس تحويل كلام مفتوح لنص.

## الأوامر
`npm install` · `npm run dev` · `npm run build` · `npm test` · `npm run eval:dialect` · `node scripts/eval-holdout.js -v`
APK: `npm run cap:android` ثم افتح `android/` في Android Studio، أو شغّل مسار GitHub Actions (`.github/workflows/android.yml`). تأكد من إذن الميكروفون (RECORD_AUDIO) للصوت.

## تدريب الـ LLM (يحتاج python3 + numpy)
`node scripts/llm-build-data.js 1000` ثم `llm/run_training.sh` (أو على دفعات: `python3 llm/train.py --resume --steps 250 --start N --total T --lr 0.0005 --d 128`).
**الحالة الحالية:** التدريب لم يكتمل (التوليد الحرّ يعيد جواباً حرفياً لنسبة قليلة من الحالات)، فمعظم الردود تأتي من قوالب المكتبة عبر فحص الأمانة. أكمل التدريب ثم ارفع `MIN_EXACT` في `tests/llm.test.js`.

## حدود صريحة
- فهم اللهجات: على مجموعة مخفية من 35 جملة الدقة الصارمة ≈ 51% (≈ 80% مع أزرار الاقتراح). المجموعة `dialectset.js` ضُبط عليها المعجم فنتيجتها (98%) متفائلة.
- نبض تعليمي ولا يغني عن الإسعاف (123) ولا عن دورة عملية.
