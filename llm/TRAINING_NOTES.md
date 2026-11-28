# ملاحظات التدريب (نسخة 47/50)
- النتيجة الحالية: `npm test` → exact 47/50، 34/34 اختبار ناجح.
- الباقي أخطاء تكرار داخل قوائم "أو ..." في الحالات: burns / poisoning / animal-bite / choking(en) (تتنقل بين دورة وأخرى).
- أوامر الاستكمال (لا تصفّر --start عند استكمال دورة مقطوعة):
  python3 llm/train.py --resume --answer-only --steps 500 --start 0 --total 500 --d 128 --lr 0.0004
- بعد كل دورة: python3 llm/reference.py ثم npm test. احتفظ بنسخة من model.bin/checkpoint.npz/adam.npz قبل كل دورة (بعض الدورات تنزّل النتيجة).
- لا تستخدم --all-questions قبل حفظ كامل.
