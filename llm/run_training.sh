#!/bin/sh
# تدريب على مرحلتين: (1) حفظ الأجوبة  (2) تعميم على كل صيغ الأسئلة مع تشويش. يحتاج python3 + numpy.
cd "$(dirname "$0")/.."
python3 llm/train.py --steps 1500 --d 128 && python3 llm/train.py --resume --all-questions --steps 700 --d 128 --lr 0.0006
