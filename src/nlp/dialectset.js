// مجموعة تقييم للهجات ولغات أخرى: [الجملة، الحالة المتوقعة]. كُتبت بعد معجم اللهجات بصياغات مختلفة، لكنها ليست اختباراً مستقلاً بالكامل
// (كاتب المعجم هو كاتبها)؛ استعملها لقياس التحسن وكشف الأخطاء لا كدليل نهائي على الدقة مع ناس حقيقيين.
export const dialectSet = [
  // خليجي
  ['ولدي انحرقت يده بالزيت', 'burns'], ['خشمه يدم ومب راضي يوقف', 'nosebleed'], ['عقرب قرصت بنتي', 'venomous-bite'], ['شرق باللقمة وما يقدر يتنفس', 'choking'],
  ['طاح من الدرج وراسه ينزف', 'head-injury'], ['السكر نازل عنده ويرجف', 'hypoglycemia'], ['ضربة شمس وحرارته مرتفعة', 'heatstroke'], ['كلب ضال عضني برجلي', 'animal-bite'], ['شرب مبيد الولد', 'poisoning'],
  ['صدري يعورني ويعرق', 'heart-attack'], ['انكسرت يدي بعد ما طحت', 'fracture'],
  // شامي
  ['ابني عم يختنق بقطعة تفاحة', 'choking'], ['اجا الدم من منخاره', 'nosebleed'], ['لسعتني عقرب بايدي', 'venomous-bite'], ['البنت اغمي عليها وصارت شاحبة', 'fainting'], ['عم يتشنج وعيونو قلبت', 'seizure'],
  ['وقع عن الدراجة وانكسرت ايدو', 'fracture'], ['كلب عضّه بإيدو', 'animal-bite'], ['وجهه اعوج وما عم يقدر يحكي', 'stroke'], ['غرق بالبحر وطلعناه', 'drowning'], ['لوى رجله وانتفخت', 'sprain'],
  // مغاربي
  ['راسو كيدور وغشي عليه', 'fainting'], ['لحنش عضو في رجلو', 'venomous-bite'], ['الدم داير من نيفو', 'nosebleed'], ['صغيري تكتل بحبة فول', 'choking'], ['تحرق بالماء الساخن', 'burns'], ['شرب جافيل وبدا كيتقيا', 'poisoning'],
  // مصري عامية
  ['العيل بلع حاجة وبقى لونه ازرق', 'choking'], ['الدم نازل جامد ومش راضي يقف', 'severe-bleeding'], ['اتكهرب من فيشة الغسالة', 'electric-shock'], ['بنتي وشها ورم بعد ما اكلت جمبري', 'anaphylaxis'], ['عمي رجله اتلوت ومش قادر يمشي', 'sprain'], ['صاحبي وقع مغمى عليه ومش بيرد', 'cpr'], ['حساسية صدر ونفسه مقطوع', 'asthma'], ['عيني دخل فيها كلور', 'eye-injury'],
  ['السكر وقع عند جدي ومش قادر يتكلم', 'hypoglycemia'], ['ابني اتخبط في راسه ورجّع', 'head-injury'], ['جرح صغير في صباعي من السكينة', 'wounds'], ['دوخة وهاغمى عليا', 'fainting'], ['الغاز ملا الحمام وانا دايخ', 'poisoning'],
  // إنجليزي
  ['my toddler swallowed a coin and is gagging', 'choking'], ['he is unconscious and not breathing', 'cpr'], ['I spilled boiling water on my arm', 'burns'], ['she has hives and her lips are swollen', 'anaphylaxis'],
  ['blood will not stop from the cut', 'severe-bleeding'], ['my nose will not stop bleeding', 'nosebleed'], ['face drooping and slurred speech', 'stroke'], ['a dog bit my leg', 'animal-bite'], ['I twisted my ankle playing football', 'sprain'],
  ['chest pain spreading to my left arm', 'heart-attack'], ['child had a seizure with fever', 'seizure'], ['bleach splashed in my eye', 'eye-injury'], ['someone got electrocuted by a live wire', 'electric-shock'], ['my diabetic dad is shaking and sweating', 'hypoglycemia'],
  ['bitten by a snake in the garden', 'venomous-bite'], ['he fell off a ladder and hit his head', 'head-injury'], ['I think my arm is broken', 'fracture'], ['overheated after running in the sun and confused', 'heatstroke'], ['almost drowned in the pool', 'drowning'], ['baby is choking and cannot cry', 'choking-infant'],
  // عربيزي
  ['3ayez a3raf 7ar2 bel maya el so5na', 'burns'], ['el 7ala 5ale2a el dam nazel mn el anf', 'nosebleed'], ['3a2rab la3any ebny', 'venomous-bite'], ['ebny betetkhane2 w mesh 3aref yetnafes', 'choking'], ['7ad we2e3 w mesh bytnfes', 'cpr'], ['ne2za sedrya w 3ar2an', 'heart-attack'],
]
