import { BodyPart, BodyPartRegionId, Projection } from '../db/schema';
import { AppLanguage } from '../i18n/translations';

const BODY_PARTS_AR: Record<BodyPartRegionId, { name: string; summary: string }> = {
  chest: {
    name: 'الصدر',
    summary: 'القفص الصدري، الرئتان، المنصف، وظل القلب.',
  },
  abdomen: {
    name: 'البطن',
    summary: 'أحشاء البطن، توزيع الغازات المعوية، والهواء الحر تحت الحجاب الحاجز.',
  },
  skull: {
    name: 'الجمجمة',
    summary: 'قبو الجمجمة، الحواف الصخرية (Petrous ridges)، والسرج التركي (Sella turcica).',
  },
  spine: {
    name: 'العمود الفقري',
    summary: 'الأجسام الفقرية العنقية والقطنية، السويقات، والمسافات بين الفقرات.',
  },
  'upper-extremity': {
    name: 'الطرف العلوي',
    summary: 'اليد، الرسغ، الساعد، ومحاذاة مفصل الكتف الحقاني العضدي.',
  },
  'lower-extremity': {
    name: 'الطرف السفلي',
    summary: 'مسافة مفصل الركبة، نقرة الكاحل (Mortise)، وأقواس القدم.',
  },
  pelvis: {
    name: 'الحوض',
    summary: 'حزام الحوض، عنقا الفخذ، ومفاصل الورك.',
  },
};

interface ProjectionArabicOverlay {
  positionName: string;
  sid: string;
  centralRayAngle: string;
  centralRayLocation: string;
  imageReceptorSize: string;
  imageReceptorOrientation: string;
  gridUsage: string;
  respirationInstruction: string;
  collimationNote: string;
  patientPosition: string;
  partPosition: string;
  anatomyDemonstrated: string[];
  imageEvaluationCriteria: string[];
  commonPositioningErrors: Array<{
    error: string;
    appearance: string;
    correction: string;
  }>;
  clinicalNotes: string;
  diagramTitle: string;
  diagramCaption: string;
}

const PROJECTIONS_AR: Record<string, ProjectionArabicOverlay> = {
  'chest-pa': {
    positionName: 'تصوير الصدر الخلفي الأمامي (PA Chest - Erect)',
    sid: '180 سم (72 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'المستوى السهمي الناصف (MSP) عند مستوى الفقرة الصدرية T7 (الزاوية السفلية للوح الكتف)',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة مانعة للتشتت (Grid / Bucky)',
    respirationInstruction: 'التصوير عند نهاية الشهيق العميق الثاني الكامل',
    collimationNote: 'تحديد الحقل ليشمل حواف الصدر الخارجية مع القمتين والزاويتين الضلعيتين الحجابيتين',
    patientPosition:
      'يقف المريض أو يجلس منتصباً مواجهاً لمستقبل الصورة العمودي (IR)، مع توزيع الوزن بالتساوي على القدمين ورفع الذقن أعلى الحافة العلوية لمستقبل الصورة.',
    partPosition:
      'توسيط المستوى السهمي الناصف (MSP) مع منتصف مستقبل الصورة دون دوران. تدوير الكتفين للأمام مع وضع ظهر اليدين على الوركين لإبعاد لوحي الكتف جانبياً خارج حقول الرئتين.',
    anatomyDemonstrated: [
      'حقول الرئتين بالكامل من القمتين إلى الزاويتين الضلعيتين الحجابيتين',
      'القصبة الهوائية الممتلئة بالهواء ومنطقة التفرع (Carina)',
      'ظل القلب والأوعية الدموية الكبرى بأقل قدر من التكبير',
      'القفص الصدري والأضلاع الخلفية والأمامية',
    ],
    imageEvaluationCriteria: [
      'انعدام الدوران: تساوي المسافة بين النهايتين القصيتين للترقوتين والعمود الفقري.',
      'شهيق كافٍ: ظهور 10 أضلاع خلفية (أو 9–10) فوق الحجاب الحاجز.',
      'إزاحة لوحي الكتف للخارج بعيداً عن حقول الرئتين المحيطية.',
      'ظهور قمتي الرئتين والزاويتين الضلعيتين الحجابيتين بالكامل دون قص.',
    ],
    commonPositioningErrors: [
      {
        error: 'دوران المريض (Patient Rotation)',
        appearance: 'عدم تساوي المسافة بين رأسي الترقوتين الإنسيين والنتوءات الشوكية.',
        correction: 'توجيه MSP عمودياً بدقة على مستقبل الصورة والتأكد من ملامسة الكتفين للمستقبل بالتساوي.',
      },
      {
        error: 'تراكب لوحي الكتف على الرئتين',
        appearance: 'تغطي الحواف الإنسية للوحي الكتف علامات الرئة الجانبية.',
        correction: 'خفض الكتفين وتدوير المرفقين للأمام مع وضع ظهر اليدين على الوركين.',
      },
      {
        error: 'عدم كفاية الشهيق',
        appearance: 'ظهور أقل من 9 أضلاع خلفية فوق الحجاب الحاجز؛ يبدو القلب متضخماً بشكل مضلل.',
        correction: 'تدريب المريض على أخذ شهيق عميق ثانٍ والتصوير عند اكتماله.',
      },
    ],
    clinicalNotes:
      'المسافة البؤرية 180 سم (72 بوصة) والاتجاه الخلفي الأمامي (PA) يقللان من تكبير القلب لأن القلب يصبح أقرب لمستقبل الصورة.',
    diagramTitle: 'هندسة حزمة الأشعة في PA Chest وإبعاد لوحي الكتف',
    diagramCaption: 'وضعية PA عمودية مع أشعة مركزية (CR) أفقية عند T7 ومسافة 180 سم SID.',
  },
  'chest-lat': {
    positionName: 'تصوير الصدر الجانبي الأيسر (Left Lateral Chest)',
    sid: '180 سم (72 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'المستوى الإكليلي الناصف (Midcoronal) عند مستوى T7',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة مانعة للتشتت (Grid / Bucky)',
    respirationInstruction: 'التصوير عند نهاية الشهيق العميق الثاني الكامل',
    collimationNote: 'يشمل عظم القص أماماً والعمود الصدري خلفاً مع القمم والزوايا الخلفية',
    patientPosition:
      'يقف المريض منتصباً مع ملامسة الجانب الأيسر لمستقبل الصورة (IR) مباشرة لتقريب القلب من الكاشف.',
    partPosition:
      'المستوى الإكليلي الناصف عمودي على مستقبل الصورة؛ رفع الذراعين فوق الرأس للإمساك بالدعامة لتجنب تراكب العضد على قمتي الرئتين.',
    anatomyDemonstrated: [
      'القلب والشريان الأبهر والحيّزين خلف القص وخلف القلب',
      'الشقوق بين الفصوص وتراكب الرئتين',
      'الفقرات الصدرية والزاويتين الضلعيتين الخلفيتين',
    ],
    imageEvaluationCriteria: [
      'انعدام الدوران: تراكب الأضلاع الخلفية (تباعد أقل من 1 سم تقريباً).',
      'ظهور عظم القص بوضع جانبي حقيقي دون ميلان.',
      'ارتفاع الذراعين والأنسجة الرخوة بعيداً عن قمم الرئتين.',
      'توسيط السرة الرئوية وانفتاح الزوايا الخلفية.',
    ],
    commonPositioningErrors: [
      {
        error: 'دوران الجذع',
        appearance: 'تباعد الأضلاع الخلفية أفقياً بأكثر من 1–1.5 سم.',
        correction: 'التأكد من تعامد المستوى الإكليلي الناصف مع مستقبل الصورة وتجنب الميلان للأمام.',
      },
      {
        error: 'انخفاض الذراعين داخل حقل التصوير',
        appearance: 'يحجب العضد والأنسجة الرخوة الفصوص العلوية للرئتين.',
        correction: 'رفع المرفقين بالكامل فوق مستوى الكتف وإبقاء الذقن مرفوعاً.',
      },
    ],
    clinicalNotes:
      'الجانب الأيسر هو الوضع القياسي ما لم يكن التقييم موجهاً لآفة في الجانب الأيمن، لأن الجانب الأيسر يقلل التشوه الهندسي للبطين الأيسر.',
    diagramTitle: 'محاذاة تصوير الصدر الجانبي الأيسر',
    diagramCaption: 'الجانب الأيسر ملاصق لمستقبل الصورة، الذراعان مرفوعتان، وCR عند T7.',
  },
  'chest-ap': {
    positionName: 'تصوير الصدر الأمامي الخلفي (AP Supine / Semi-Erect)',
    sid: '100–180 سم (40–72 بوصة، يُوثَّق الفعلي)',
    centralRayAngle: 'عمودية على المحور الطولي للقص (عادةً 3°–5° نحو القدمين Caudad للمرضى المستلقين)',
    centralRayLocation: 'أسفل الثلمة الوداجية بـ 8–10 سم (مستوى T7)',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'عرضي (Landscape)',
    gridUsage: 'بدون شبكة أو بشبكة متنقلة (تجنّب قطع الشبكة Grid Cutoff)',
    respirationInstruction: 'التصوير عند أقصى شهيق ممكن حسب حالة المريض',
    collimationNote: 'تحديد الحقل للتجويف الصدري دون قص القمتين أو الزوايا الجانبية',
    patientPosition:
      'مستلقٍ على الظهر (Supine) أو شبه جالس (Semi-Erect) عندما لا يستطيع المريض الوقوف لتصوير PA.',
    partPosition:
      'توضع الحافة العلوية لمستقبل الصورة أعلى الكتفين بـ 4–5 سم مع إبقاء الجذع مستوياً دون ميلان جانبي.',
    anatomyDemonstrated: [
      'حقول الرئتين والمنصف والأنابيب السريرية (أنبوب التنفس والقساطر المركزية)',
      'ملاحظة: يبدو القلب مكبراً نسبياً مقارنة بوضعية PA بسبب موقعه الأمامي وقصر SID',
    ],
    imageEvaluationCriteria: [
      'تظهر الترقوتان أعلى وأكثر أفقية مقارنة بـ PA مع بقاء القمم مرئية.',
      'تساوي بعد النهايتين القصيتين للترقوتين عن العمود الفقري.',
      'شمول كامل عرض الرئتين والزاويتين الضلعيتين الحجابيتين.',
    ],
    commonPositioningErrors: [
      {
        error: 'مظهر قمي مائل للأعلى (Apical Lordotic)',
        appearance: 'تظهر الترقوتان فوق قمم الرئتين وتبدو الأضلاع أفقية.',
        correction: 'إمالة الأشعة المركزية قليلاً نحو القدمين (3°–5° Caudad) لتتعامد مع عظم القص.',
      },
      {
        error: 'قطع الشبكة المتنقلة (Grid Cutoff)',
        appearance: 'انخفاض واضح في الكثافة على أحد الحافتين الجانبيتين أو كليهما.',
        correction: 'توسيط الأشعة المركزية بدقة فوق مركز الشبكة وتعمدها على سطحها.',
      },
    ],
    clinicalNotes:
      'يجب دائماً وضع علامة "AP" وتوثيق المسافة البؤرية الفعلية (SID) حتى لا يُساء تفسير تكبير القلب الظاهري.',
    diagramTitle: 'هندسة التصوير المتنقل AP للصدر',
    diagramCaption: 'الأشعة المركزية متعامدة مع عظم القص ومستقبل الصورة خلف T7.',
  },
  'abdomen-ap-supine': {
    positionName: 'تصوير البطن الأمامي الخلفي مستلقياً (AP Supine KUB)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'المستوى السهمي الناصف (MSP) عند مستوى العرف الحرقفي (Iliac Crests)',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة الطاولة (Grid / Table Bucky)',
    respirationInstruction: 'التصوير عند نهاية الزفير (Expiration)',
    collimationNote: 'يشمل الارتفاق العاني (Symphysis Pubis) أسفلاً وأعلى البطن قدر الإمكان',
    patientPosition:
      'يستلقي المريض على ظهره على الطاولة مع مد الساقين ووضع وسادة تحت الركبتين لإراحة الفقرات القطنية.',
    partPosition:
      'توسيط MSP مع خط منتصف الطاولة؛ التأكد من تساوي بعد الشوكين الحرقفيين الأماميين العلويين (ASIS) عن الطاولة لمنع دوران الحوض.',
    anatomyDemonstrated: [
      'حدود الكليتين والحالبين والمثانة (KUB)',
      'حواف عضلتي البسواس (Psoas) والحافة السفلية للكبد',
      'توزيع غازات الأمعاء والعمود الفقري القطني',
    ],
    imageEvaluationCriteria: [
      'ظهور الارتفاق العاني عند الحافة السفلية للصورة.',
      'انعدام الدوران: تماثل جناحي الحرقفة وتوسيط النتوءات الشوكية.',
      'وضوح التباين عند الزفير دون ضبابية حركة.',
    ],
    commonPositioningErrors: [
      {
        error: 'قص الارتفاق العاني',
        appearance: 'عدم شمول أسفل الحوض والمثانة البولية البعيدة.',
        correction: 'جس العرف الحرقفي بدقة وضبط الحافة السفلية لمستقبل الصورة أسفل الارتفاق العاني مباشرة.',
      },
      {
        error: 'ضبابية الحركة (Motion Unsharpness)',
        appearance: 'عدم وضوح حواف الغازات المعوية وحدود عضلة البسواس.',
        correction: 'الانتظار 1–2 ثانية بعد اكتمال الزفير قبل بدء التعرض.',
      },
    ],
    clinicalNotes:
      'التصوير عند الزفير يرفع الحجاب الحاجز ويوزع محتويات البطن بشكل متجانس مما يحسن التباين الشعاعي.',
    diagramTitle: 'إعداد تصوير البطن مستلقياً (KUB)',
    diagramCaption: 'الأشعة المركزية (CR) على MSP عند مستوى العرف الحرقفي و100 سم SID.',
  },
  'abdomen-ap-erect': {
    positionName: 'تصوير البطن الأمامي الخلفي واقفاً (AP Erect Abdomen)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية أفقية (0°)',
    centralRayLocation: 'MSP أعلى العرف الحرقفي بـ ~5 سم (2 بوصة) لشمول قبتي الحجاب الحاجز',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة عمودية (Vertical Grid / Bucky)',
    respirationInstruction: 'التصوير عند نهاية الزفير',
    collimationNote: 'يجب شمول قبتي الحجاب الحاجز في الحافة العلوية',
    patientPosition:
      'يقف المريض منتصباً وظهره ملاصق لمستقبل الصورة العمودي؛ يُفضَّل بقاؤه منتصباً 5–10 دقائق قبل التصوير عند الاشتباه بهواء حر.',
    partPosition:
      'محاذاة MSP مع منتصف مستقبل الصورة مع توزيع الوزن بالتساوي على القدمين.',
    anatomyDemonstrated: [
      'مستويات السوائل والهواء (Air-fluid levels) داخل الأمعاء',
      'الهواء الحر تحت الحجاب الحاجز (Pneumoperitoneum)',
    ],
    imageEvaluationCriteria: [
      'وضوح قبتي الحجاب الحاجز بالكامل في أعلى الصورة.',
      'وضوح سطوح السوائل والهواء الأفقية.',
      'انعدام دوران العمود الفقري والحوض.',
    ],
    commonPositioningErrors: [
      {
        error: 'قص الحجاب الحاجز من الأعلى',
        appearance: 'تعذّر تقييم وجود هواء حر تحت الحجاب الحاجز.',
        correction: 'رفع نقطة CR ومستقبل الصورة 5 سم فوق العرف الحرقفي.',
      },
    ],
    clinicalNotes:
      'يجب دائماً وضع علامة "ERECT" (واقف) لتفسير مستويات السوائل والهواء بدقة.',
    diagramTitle: 'تصوير البطن واقفاً مع شمول الحجاب الحاجز',
    diagramCaption: 'أشعة أفقية أعلى العرف الحرقفي بـ 5 سم لشمول قبتي الحجاب الحاجز.',
  },
  'skull-pa-caldwell': {
    positionName: 'تصوير الجمجمة الخلفي الأمامي المحوري - كولدويل (PA Axial Caldwell 15°)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: '15° نحو القدمين (Caudad) بالنسبة لخط OML',
    centralRayLocation: 'تخرج الأشعة عند نقطة الأنفية (Nasion)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة مانعة للتشتت (Grid / Bucky)',
    respirationInstruction: 'إيقاف التنفس أثناء التعرض',
    collimationNote: 'تحديد الحقل بدقة حول حواف القحف الخارجية',
    patientPosition:
      'منبطحاً على البطن (Prone) أو منتصباً مواجهاً لمستقبل الصورة مع استناد الجبهة والأنف على السطح.',
    partPosition:
      'تعامد خط OML (المداري الصماخي) مع مستقبل الصورة؛ ضبط MSP عمودياً دون ميلان أو دوران.',
    anatomyDemonstrated: [
      'العظم الجبهي والجيوب الجبهية',
      'حواف الحجاجين، عرف الديك (Crista galli)، والشقوق الحجاجية العلوية',
      'إسقاط الحواف الصخرية في الثلث السفلي من الحجاجين (بزاوية 15°)',
    ],
    imageEvaluationCriteria: [
      'ظهور الحواف الصخرية متناظرة في الثلث السفلي من الحجاجين.',
      'تساوي المسافة من الحافة الجانبية للحجاج إلى القشرة القحفية في الجانبين.',
      'توسيط عرف الديك عمودياً.',
    ],
    commonPositioningErrors: [
      {
        error: 'خطأ في خط OML أو زاوية CR',
        appearance: 'تغطي الحواف الصخرية كامل الحجاج (عند 0°) أو تنزل أسفل الحافة السفلية (>25°).',
        correction: 'التحقق من تعامد OML وضبط ميل الأنبوب على 15° Caudad بدقة.',
      },
      {
        error: 'دوران الرأس',
        appearance: 'يبدو أحد الحجاجين أضيق من الآخر.',
        correction: 'التأكد من تساوي بعد فتحتي الأذن الخارجيتين (EAMs) عن مستقبل الصورة.',
      },
    ],
    clinicalNotes:
      'زاوية 15° Caudad في طريقة كولدويل تزيح الحواف الصخرية إلى الثلث السفلي فتُظهر الثلثين العلويين من الحجاج بوضوح.',
    diagramTitle: 'إسقاط كولدويل للجمجمة (15° Caudad)',
    diagramCaption: 'خط OML عمودي على IR؛ زاوية CR 15° نحو القدمين تخرج عند Nasion.',
  },
  'skull-lateral': {
    positionName: 'تصوير الجمجمة الجانبي (Lateral Cranium)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'أعلى الصماخ السمعي الخارجي (EAM) بـ 5 سم (2 بوصة)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'عرضي (Landscape)',
    gridUsage: 'شبكة مانعة للتشتت (Grid / Bucky)',
    respirationInstruction: 'إيقاف التنفس أثناء التعرض',
    collimationNote: 'تحديد الحقل ليشمل كامل قبو الجمجمة والقذال',
    patientPosition:
      'شبه منبطح (مائل الجسم) أو جالس منتصب مع ملامسة الجانب المطلوب لمستقبل الصورة.',
    partPosition:
      'المستوى السهمي الناصف (MSP) موازٍ لمستقبل الصورة؛ خط ما بين الحدقتين (IPL) عمودي على IR؛ خط IOML موازٍ للمحور العرضي للمستقبل.',
    anatomyDemonstrated: [
      'تراكب العظام الجدارية والجبهية والصدغية والقذالية',
      'السرج التركي (Sella turcica) في وضع جانبي حقيقي',
      'النتوءات السريرية الأمامية والخلفية وظهر السرج',
    ],
    imageEvaluationCriteria: [
      'تراكب أسقف الحجاج والأجنحة الكبرى للعظم الوتدي والصماخين السمعيين.',
      'ظهور السرج التركي بوضوح دون دوران أو ميلان.',
      'شمول كامل قمة الرأس والعظم القذالي.',
    ],
    commonPositioningErrors: [
      {
        error: 'ميلان الرأس الجانبي (Tilt)',
        appearance: 'انفصال عمودي بين سقفي الحجاجين والصماخين السمعيين.',
        correction: 'دعم الذقن بإسفنجة شفافة للأشعة والتأكد من تعامد IPL مع IR.',
      },
      {
        error: 'دوران الرأس (Rotation)',
        appearance: 'ازدواج أمامي-خلفي لفرعي الفك السفلي وأجنحة الوتدي.',
        correction: 'ضبط MSP موازياً تماماً لسطح الكاشف.',
      },
    ],
    clinicalNotes:
      'افحص تعامد IPL وموازاة MSP بشكل منفصل؛ فالميلان يسبب انفصالاً عمودياً بينما يسبب الدوران انفصالاً أمامياً خلفياً.',
    diagramTitle: 'محاذاة تصوير الجمجمة الجانبي',
    diagramCaption: 'MSP موازٍ وIPL عمودي على IR؛ الأشعة المركزية 5 سم فوق EAM.',
  },
  'skull-towne': {
    positionName: 'تصوير الجمجمة المحوري الأمامي الخلفي - تاون (AP Axial Towne)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: '30° نحو القدمين (Caudad) بالنسبة لـ OML (أو 37° بالنسبة لـ IOML)',
    centralRayLocation: 'على MSP أعلى المقطب (Glabella) بـ ~6 سم مروراً بمستوى EAMs',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة مانعة للتشتت (Grid / Bucky)',
    respirationInstruction: 'إيقاف التنفس',
    collimationNote: 'شمول قبو الجمجمة ومنطقة الثقبة العظمى (Foramen Magnum)',
    patientPosition:
      'مستلقياً على الظهر أو منتصباً مع استناد مؤخرة الرأس بإحكام على مستقبل الصورة.',
    partPosition:
      'خفض الذقن حتى يصبح OML عمودياً على IR (أو استخدام IOML مع 37° Caudad عند تعذّر ثني الرقبة) مع توسيط MSP.',
    anatomyDemonstrated: [
      'العظم القذالي والثقبة العظمى (Foramen magnum)',
      'إسقاط ظهر السرج والنتوءات السريرية الخلفية داخل الثقبة العظمى',
      'تناظر الأهرام الصخرية في الجانبين',
    ],
    imageEvaluationCriteria: [
      'ظهور ظهر السرج بوضوح داخل ظل الثقبة العظمى.',
      'تناظر الحواف الصخرية على الجانبين.',
      'شمول كامل العظم القذالي وقمة الجمجمة.',
    ],
    commonPositioningErrors: [
      {
        error: 'زاوية ميل غير كافية',
        appearance: 'يسقط ظهر السرج أعلى الثقبة العظمى بدلاً من داخلها.',
        correction: 'التأكد من خفض الذقن (OML عمودي) أو زيادة الزاوية إلى 37° مع IOML.',
      },
    ],
    clinicalNotes:
      'تذكّر فارق 7° بين OML وIOML: زاوية 30° Caudad مع OML تعادل 37° Caudad مع IOML.',
    diagramTitle: 'إسقاط تاون للجمجمة (30° Caudad لـ OML)',
    diagramCaption: 'خفض الذقن لتعامد OML مع IR؛ زاوية 30° تسقط ظهر السرج داخل الثقبة العظمى.',
  },
  'spine-cervical-lat': {
    positionName: 'تصوير الفقرات العنقية الجانبي منتصباً (Lateral Cervical Spine)',
    sid: '150–180 سم (60–72 بوصة)',
    centralRayAngle: 'عمودية أفقية (0°)',
    centralRayLocation: 'مستوى الفقرة العنقية C4 (الحافة العلوية للغضروف الدرقي)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة عمودية أو تقنية فجوة الهواء (Air-Gap)',
    respirationInstruction: 'التصوير عند نهاية الزفير الكامل لخفض الكتفين لأقصى حد',
    collimationNote: 'تحديد الحقل بدقة للأنسجة العنقية؛ يجب إظهار C1 حتى الوصل C7–T1',
    patientPosition:
      'منتصباً بالوضع الجانبي (جالساً أو واقفاً) مع ملامسة الكتف لمستقبل الصورة؛ يُمنع تحريك مرضى الإصابات قبل التقييم الطبي.',
    partPosition:
      'توسيط المستوى الإكليلي الناصف على IR؛ خفض الكتفين بالتساوي ورفع الذقن قليلاً حتى لا يتراكب الفك السفلي مع C1–C2.',
    anatomyDemonstrated: [
      'أجسام الفقرات العنقية C1–C7 والمسافة بين C7–T1',
      'المفاصل الوجيهية والنتوءات الشوكية والأقراص بين الفقرات',
      'حدود الأنسجة الرخوة أمام الفقرات',
    ],
    imageEvaluationCriteria: [
      'ظهور جميع الفقرات السبع والوصل العنقي الصدري C7–T1 بوضوح.',
      'تراكب الأعمدة المفصلية اليمنى واليسرى وفرعي الفك السفلي.',
      'انفتاح المسافات بين الفقرات.',
    ],
    commonPositioningErrors: [
      {
        error: 'حجب الكتفين للفقرة C7',
        appearance: 'تراكب رأسي العضد والترقوتين فوق C7–T1.',
        correction: 'خفض الكتفين مع الزفير الكامل؛ وإذا بقي محجوباً يُجرى إسقاط السباح (Swimmer’s Lateral).',
      },
      {
        error: 'انخفاض الذقن أكثر من اللازم',
        appearance: 'تراكب زوايا الفك السفلي على C1–C2.',
        correction: 'رفع الذقن قليلاً لتجنب تراكب الفك مع الفقرات العلوية.',
      },
    ],
    clinicalNotes:
      'تُستخدم مسافة SID طويلة (150–180 سم) لتعويض زيادة المسافة بين الجسم والمستقبل (OID) الناتجة عن عرض الكتفين.',
    diagramTitle: 'تصوير الفقرات العنقية الجانبي بمسافة SID طويلة',
    diagramCaption: 'مسافة 150–180 سم SID، أشعة أفقية عند C4، وخفض الكتفين عند الزفير.',
  },
  'spine-lumbar-ap': {
    positionName: 'تصوير الفقرات القطنية الأمامي الخلفي (AP Lumbar Spine)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'MSP عند مستوى العرف الحرقفي (L4–L5) لمستقبل 35×43 سم؛ أو أعلى بـ 4 سم لمستقبل 30×35 سم',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة) أو 30 × 35 سم',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة الطاولة (Grid / Table Bucky)',
    respirationInstruction: 'التصوير عند نهاية الزفير',
    collimationNote: 'تحديد الحقل جانبياً حتى حدود عضلة البسواس والمفصلين العجزيين الحرقفيين',
    patientPosition:
      'مستلقياً على الظهر مع ثني الوركين والركبتين فوق وسادة لتقليل التقعر القطني (Lordosis) وملاصقة الظهر للطاولة.',
    partPosition:
      'توسيط MSP مع منتصف الطاولة؛ التأكد من تساوي بعد ASIS في الجانبين لمنع الدوران.',
    anatomyDemonstrated: [
      'أجسام الفقرات القطنية L1–L5 والمسافات الغضروفية بينها',
      'النتوءات المستعرضة والشوكية والسويقات والمفاصل العجزية الحرقفية',
      'العجز (عند استخدام مستقبل 35 × 43 سم)',
    ],
    imageEvaluationCriteria: [
      'محاذاة النتوءات الشوكية مع منتصف أجسام الفقرات.',
      'تناظر السويقات والمفاصل العجزية الحرقفية.',
      'انفتاح المسافات بين الفقرات بفضل ثني الركبتين.',
    ],
    commonPositioningErrors: [
      {
        error: 'ترك الساقين ممدودتين بالكامل',
        appearance: 'يزداد التقعر القطني فتضيق مسافات L4–L5 وL5–S1.',
        correction: 'ثني الركبتين والوركين فوق دعامة ملائمة.',
      },
      {
        error: 'عدم تضييق الحقل جانبياً',
        appearance: 'انخفاض التباين نتيجة الأشعة المتشتتة من البطن.',
        correction: 'تضييق الحقل مباشرة خارج النتوءات المستعرضة والمفاصل العجزية الحرقفية.',
      },
    ],
    clinicalNotes:
      'ثني الركبتين هو الخطوة الأهم لمحاذاة الأقراص الغضروفية القطنية مع تباعد حزمة الأشعة.',
    diagramTitle: 'تصوير الفقرات القطنية AP مع ثني الركبتين',
    diagramCaption: 'ثني الركبتين لتسطيح التقعر القطني؛ أشعة عمودية عند العرف الحرقفي.',
  },
  'spine-lumbar-lat': {
    positionName: 'تصوير الفقرات القطنية الجانبي (Lateral Lumbar Spine)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية إذا كان العمود موازياً للطاولة؛ أو 5°–8° نحو القدمين إذا تدلّى الخصر',
    centralRayLocation: 'مستوى العرف الحرقفي (L4–L5) في المستوى الإكليلي الناصف/الثلث الخلفي',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة الطاولة مع شريط رصاصي خلف المريض لامتصاص التشتت',
    respirationInstruction: 'التصوير عند نهاية الزفير',
    collimationNote: 'تضييق الحقل ليشمل الأجسام الفقرية والنتوءات الشوكية',
    patientPosition:
      'وضعية جانبية حقيقية (عادةً على الجانب الأيسر) مع ثني الركبتين ووضع وسادة بينهما.',
    partPosition:
      'وضع دعامة شفافة للأشعة تحت الخصر أعلى العرف الحرقفي للحفاظ على استقامة العمود الفقري أفقياً وموازياً للطاولة.',
    anatomyDemonstrated: [
      'أجسام الفقرات القطنية L1–L5 بالوضع الجانبي',
      'الثقب بين الفقرية والمسافات الغضروفية',
      'النتوءات الشوكية والوصل L5–S1',
    ],
    imageEvaluationCriteria: [
      'انفتاح المسافات بين الفقرات وتراكب الحواف الخلفية للأجسام الفقرية.',
      'وضوح الثقب بين الفقرية L1–L4.',
      'شبه تراكب لعرفتي الحرقفة.',
    ],
    commonPositioningErrors: [
      {
        error: 'تدلّي الخصر جانبياً',
        appearance: 'انغلاق المسافات بين الفقرات وازدواج الحواف الخلفية للأجسام.',
        correction: 'وضع إسفنجة تحت الخصر حتى يستوي خط النتوءات الشوكية أو إمالة CR بمقدار 5°–8° Caudad.',
      },
    ],
    clinicalNotes:
      'وضع شريحة رصاص مطاطية على الطاولة خلف الظهر مباشرة يحسّن تباين الصورة بامتصاص التشتت الخلفي.',
    diagramTitle: 'محاذاة تصوير الفقرات القطنية الجانبي',
    diagramCaption: 'دعم الخصر أفقياً؛ أشعة عمودية عند مستوى العرف الحرقفي.',
  },
  'upper-hand-pa': {
    positionName: 'تصوير اليد الخلفي الأمامي (PA Hand)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'المفصل السنعي السلامي الثالث (3rd MCP Joint)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'بدون شبكة (على سطح الطاولة Tabletop)',
    respirationInstruction: 'لا يتطلب حبس النفس',
    collimationNote: 'يشمل أطراف الأصابع حتى النهاية البعيدة للكعبرة والزند',
    patientPosition:
      'يجلس المريض بجانب الطاولة مع ثني المرفق 90° واستناد الساعد مستوياً على سطح الطاولة.',
    partPosition:
      'تُوضع اليد منبطحةً ومستويةً على مستقبل الصورة مع مباعدة الأصابع قليلاً دون شد ومحاذاة المحور الطولي لليد والرسغ مع IR.',
    anatomyDemonstrated: [
      'السلاميات وعظام المشط وعظام الرسغ',
      'النهاية البعيدة للكعبرة والزند',
      'المفاصل بين السلاميات والمفاصل السنعية السلامية',
    ],
    imageEvaluationCriteria: [
      'انعدام الدوران: تقعّر متماثل على جانبي أجسام المشط والسلاميات.',
      'تباعد الأنسجة الرخوة للأصابع دون تراكب.',
      'انفتاح مفاصل MCP وIP وشمول الرسغ.',
    ],
    commonPositioningErrors: [
      {
        error: 'تقوّس راحة اليد',
        appearance: 'قصر ظاهري في السلاميات وانغلاق مفاصل MCP وIP.',
        correction: 'إرخاء الكف تماماً ليلامس سطح مستقبل الصورة بالكامل.',
      },
    ],
    clinicalNotes:
      'يُجلس المريض عند طرف الطاولة مع استخدام واقٍ تناسلي وإبعاد الرأس عن مسار الحزمة الأولية.',
    diagramTitle: 'إعداد تصوير اليد PA على الطاولة',
    diagramCaption: 'اليد منبسطة على الكاشف؛ الأشعة عمودية على مفصل MCP الثالث.',
  },
  'upper-wrist-pa': {
    positionName: 'تصوير الرسغ الخلفي الأمامي (PA Wrist)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'منطقة منتصف الرسغ (Midcarpal area)',
    imageReceptorSize: '18 × 24 سم (8 × 10 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'بدون شبكة (Tabletop)',
    respirationInstruction: 'لا يتطلب حبس النفس',
    collimationNote: 'يشمل النهاية البعيدة للكعبرة والزند حتى منتصف عظام المشط',
    patientPosition:
      'يجلس المريض عند طرف الطاولة بحيث يكون الكتف والمرفق والرسغ في مستوى أفقي واحد.',
    partPosition:
      'تُبسط اليد على الكاشف مع ثني الأصابع برفق (تقويس لطيف) حتى يلامس الوجه الأمامي للرسغ سطح مستقبل الصورة مباشرة.',
    anatomyDemonstrated: [
      'عظام الرسغ الثمانية (القاربـي، الهلالي، إلخ)',
      'النهاية البعيدة للكعبرة والزند وقواعد المشط',
    ],
    imageEvaluationCriteria: [
      'وضعية PA حقيقية دون دوران للنهاية البعيدة للكعبرة والزند.',
      'وضوح المسافات بين عظام الرسغ.',
    ],
    commonPositioningErrors: [
      {
        error: 'ترك الأصابع ممدودة تماماً دون ثني خفيف',
        appearance: 'يرتفع الرسغ عن الكاشف مما يزيد OID ويغلق المفصل الكعبري الرسغي.',
        correction: 'ثني الأصابع برفق ليلامس الرسغ الكاشف مباشرة.',
      },
    ],
    clinicalNotes:
      'الثني اللطيف للأصابع يقلل المسافة بين الجزء والكاشف (OID) ويفتح المفصل الكعبري الرسغي.',
    diagramTitle: 'توسيط منتصف الرسغ في وضعية PA',
    diagramCaption: 'تقويس لطيف للأصابع لملامسة الرسغ للمستقبل؛ CR على منتصف الرسغ.',
  },
  'upper-shoulder-ap': {
    positionName: 'تصوير الكتف الأمامي الخلفي - دوران خارجي (AP Shoulder External Rotation)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'أسفل الناتئ الغرابي (Coracoid Process) بـ 2.5 سم (1 بوصة)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'عرضي (Landscape)',
    gridUsage: 'شبكة مانعة للتشتت (Grid / Bucky)',
    respirationInstruction: 'إيقاف التنفس أثناء التعرض',
    collimationNote: 'يشمل الجزء القريب من العضد والترقوة والمفصل الأخرمي الترقوي وأعلى لوح الكتف',
    patientPosition:
      'منتصباً أو مستلقياً مع توسيط الكتف الخلفي على الكاشف دون تدوير الجذع.',
    partPosition:
      'إبعاد الذراع قليلاً وتدوير اليد للخارج (Supination) حتى يصبح اللقمتان العضديتان عند المرفق موازيتين لمستقبل الصورة.',
    anatomyDemonstrated: [
      'العضد القريب في الوضعية التشريحية AP الحقيقية',
      'ظهور الأحدوبة الكبرى (Greater tubercle) جانبياً بوضوح',
      'المفصل الحقاني العضدي والترقوة والمفصل الأخرمي الترقوي',
    ],
    imageEvaluationCriteria: [
      'بروز الأحدوبة الكبرى بوضوح على الحافة الجانبية للعضد.',
      'تراكب الأحدوبة الصغرى فوق رأس العضد.',
      'تداخل طفيف بين رأس العضد والجوف الحقاني.',
    ],
    commonPositioningErrors: [
      {
        error: 'عدم اكتمال الدوران الخارجي',
        appearance: 'بقاء الأحدوبة الكبرى متراكبة فوق رأس العضد.',
        correction: 'جس لقمتي العضد وتدوير الذراع للخارج حتى تتوازيا مع الكاشف (يُمنع التدوير عند الاشتباه بكسر!).',
      },
    ],
    clinicalNotes:
      'قاعدة سريرية مهمة: عند الاشتباه بكسر أو خلع لا تقم بتدوير الذراع أبداً؛ استخدم AP محايد مع إسقاط Y الكتفي.',
    diagramTitle: 'تصوير الكتف AP مع دوران خارجي',
    diagramCaption: 'اللقمتان موازيتان للمستقبل؛ CR أسفل الناتئ الغرابي بـ 2.5 سم.',
  },
  'lower-knee-ap': {
    positionName: 'تصوير الركبة الأمامي الخلفي (AP Knee)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: '0° (أو إمالة 3°–5° حسب قياس المسافة بين ASIS والطاولة)',
    centralRayLocation: 'أسفل قمة الرضفة (Patellar Apex) بـ 1.25 سم (0.5 بوصة)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'شبكة الطاولة أو على الطاولة للأحجام الصغيرة',
    respirationInstruction: 'لا يتطلب حبس النفس',
    collimationNote: 'يشمل أسفل الفخذ ومفصل الركبة وأعلى الظنبوب والشظية',
    patientPosition:
      'مستلقياً على الظهر مع مد الساق بالكامل وعدم دوران الحوض.',
    partPosition:
      'تدوير الساق للداخل قليلاً (3°–5°) حتى يصبح الخط بين لقمتي الفخذ موازياً لمستقبل الصورة.',
    anatomyDemonstrated: [
      'نهاية الفخذ البعيدة والرضفة وأعلى الظنبوب والشظية',
      'انفتاح مسافة المفصل الفخذي الظنبوبي',
    ],
    imageEvaluationCriteria: [
      'تماثل وانفتاح مسافة المفصل الفخذي الظنبوبي.',
      'توسيط الرضفة بين لقمتي الفخذ.',
      'تراكب طفيف لرأس الشظية مع اللقمة الجانبية للظنبوب (~0.5 سم).',
    ],
    commonPositioningErrors: [
      {
        error: 'ترك القدم مدوّرة للخارج',
        appearance: 'انزياح الرضفة جانبياً وزيادة تراكب رأس الشظية مع الظنبوب.',
        correction: 'تدوير الساق بالكامل للداخل 3°–5° لموازاة اللقمتين مع الكاشف.',
      },
      {
        error: 'انغلاق مسافة المفصل بسبب سماكة الحوض',
        appearance: 'ميلان الهضبة الظنبوبية وإخفاء المفصل.',
        correction: 'إمالة CR بـ 3°–5° Caudad للنحيفين (<19 سم) أو 3°–5° Cephalad (>24 سم).',
      },
    ],
    clinicalNotes:
      'يُفضَّل تصوير الركبتين بوضعية الوقوف وتحميل الوزن عند تقييم خشونة المفاصل.',
    diagramTitle: 'محاذاة اللقمتين في تصوير الركبة AP',
    diagramCaption: 'اللقمتان موازيتان للمستقبل؛ CR أسفل قمة الرضفة بـ 1.25 سم.',
  },
  'lower-ankle-mortise': {
    positionName: 'تصوير الكاحل مورتيس بدوران داخلي 15°–20° (AP Mortise Ankle)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'منتصف المسافة بين الكعبين الإنسي والوحشي',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'بدون شبكة (Tabletop)',
    respirationInstruction: 'لا يتطلب حبس النفس',
    collimationNote: 'يشمل الثلث البعيد من الساق وقواعد المشط القريبة',
    patientPosition:
      'مستلقياً أو جالساً على الطاولة مع مد الساق ووضع دعامة تحت الركبة.',
    partPosition:
      'عطف القدم ظهرياً قليلاً وتدوير الساق والقدم معاً للداخل 15°–20° حتى يتوازى الخط بين الكعبين مع مستقبل الصورة.',
    anatomyDemonstrated: [
      'كامل نقرة الكاحل (المفصل الظنبوبي الكعبي)',
      'نهاية الشظية والكعبين الإنسي والوحشي وقبة الكعب (Talar dome)',
    ],
    imageEvaluationCriteria: [
      'تساوي المسافة المفصلية المفتوحة إنسيّاً وعلويّاً ووحشيّاً حول عظم الكعب.',
      'انفتاح المفصل الظنبوبي الشظوي البعيد دون تراكب.',
      'عدم وجود ميلان في عظم الكعب.',
    ],
    commonPositioningErrors: [
      {
        error: 'عدم كفاية الدوران الداخلي',
        appearance: 'يتراكب الكعب الوحشي على الحد الوحشي لعظم الكعب فيغلق النقرة الجانبية.',
        correction: 'تدوير الساق بالكامل (وليس القدم وحدها) للداخل 15°–20° حتى يتساوى بعد الكعبين عن الطاولة.',
      },
    ],
    clinicalNotes:
      'في إسقاط AP الحقيقي للكاحل يكفي دوران داخلي 3°–5°، أما في إسقاط Mortise فيلزم 15°–20° لموازاة الكعبين مع IR.',
    diagramTitle: 'تصوير نقرة الكاحل مورتيس (15°–20°)',
    diagramCaption: 'الخط بين الكعبين موازٍ لـ IR؛ CR في المنتصف بين الكعبين.',
  },
  'lower-foot-ap': {
    positionName: 'تصوير القدم الأمامي الخلفي الظهري الأخمصي (AP Dorsoplantar Foot)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: '10° خلفياً (نحو الكعب)، متعامدة مع عظام المشط',
    centralRayLocation: 'قاعدة عظم المشط الثالث',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'طولي (Portrait)',
    gridUsage: 'بدون شبكة (Tabletop)',
    respirationInstruction: 'لا يتطلب حبس النفس',
    collimationNote: 'يشمل جميع السلاميات حتى عظام الرسغ والكعب',
    patientPosition:
      'مستلقياً أو جالساً مع ثني الركبة واستناد باطن القدم مسطحاً على مستقبل الصورة.',
    partPosition:
      'محاذاة المحور الطولي للقدم مع IR والتأكد من بقاء الساق عمودية دون ميلان جانبي أو إنسي.',
    anatomyDemonstrated: [
      'السلاميات، عظام المشط، العظام الإسفينية، النردي، والزورقي',
      'المفاصل الرصغية المشطية (TMT) والمشطية السلامية (MTP)',
    ],
    imageEvaluationCriteria: [
      'انفتاح المفاصل الرصغية المشطية بفضل زاوية 10° الخلفية.',
      'تساوي المسافات بين أجسام المشط الثاني إلى الخامس.',
      'انعدام الميلان الإنسي أو الوحشي.',
    ],
    commonPositioningErrors: [
      {
        error: 'ترك الأشعة عمودية (0°) بدلاً من 10° خلفياً',
        appearance: 'قصر ظاهري في عظام المشط وانغلاق المفاصل الرصغية المشطية.',
        correction: 'إمالة CR 10° نحو الكعب لتتعامد مع انحدار ظهر القدم.',
      },
    ],
    clinicalNotes:
      'إذا كانت القدم مسطحة القوس طبيعياً أو استُخدم إسفين 15° تحت المستقبل، تُعدَّل زاوية الأشعة تبعاً لذلك.',
    diagramTitle: 'تصوير القدم AP بزاوية 10° نحو الكعب',
    diagramCaption: 'باطن القدم مسطح على IR؛ CR بزاوية 10° نحو الكعب عند قاعدة المشط الثالث.',
  },
  'pelvis-ap': {
    positionName: 'تصوير الحوض الأمامي الخلفي ثنائي الجانب (AP Pelvis)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'MSP في منتصف المسافة بين ASIS والحد العلوي للارتفاق العاني (~5 سم أسفل ASIS)',
    imageReceptorSize: '35 × 43 سم (14 × 17 بوصة)',
    imageReceptorOrientation: 'عرضي (Landscape)',
    gridUsage: 'شبكة الطاولة (Grid / Table Bucky)',
    respirationInstruction: 'إيقاف التنفس عند الزفير',
    collimationNote: 'يشمل كامل العرفين الحرقفيين أعلاه وأعلى عظمي الفخذ أسفل المدورين الصغيرين',
    patientPosition:
      'مستلقياً على الظهر مع وضع الذراعين على الصدر أو بجانب الجسم بعيداً عن الحوض.',
    partPosition:
      'توسيط MSP مع الطاولة؛ تساوي بعد ASIS عن الطاولة؛ تدوير الساقين للداخل 15°–20° (ما لم يُشتبه بكسر أو خلع) لموازاة عنقي الفخذ مع IR.',
    anatomyDemonstrated: [
      'حزام الحوض (الحرقفة، الإسك، العانة)، العجز، والعصعص',
      'كلا مفصلي الورك ورأسي وعنقي الفخذ والمدورين الكبيرين',
    ],
    imageEvaluationCriteria: [
      'انعدام دوران الحوض: تناظر جناحي الحرقفة والثقبتين السداديتين.',
      'ظهور عنقي الفخذ بالكامل دون قصر، مع اختفاء أو صغر المدورين الصغيرين.',
      'شمول L5 حتى الثلث القريب من جسمي الفخذ.',
    ],
    commonPositioningErrors: [
      {
        error: 'ترك القدمين مدورتين للخارج',
        appearance: 'قصر ظاهري في عنقي الفخذ وبروز واضح للمدورين الصغيرين إنسيّاً.',
        correction: 'تدوير الساقين للداخل 15°–20° (يُمنع تماماً عند الاشتباه بكسر الورك!).',
      },
      {
        error: 'قص الحرقفتين من الأعلى',
        appearance: 'انقطاع الحافة العلوية لجناحي الحرقفة.',
        correction: 'وضع الحافة العلوية لمستقبل الصورة 2.5–4 سم أعلى العرفين الحرقفيين.',
      },
    ],
    clinicalNotes:
      'قاعدة إصابات حرجة: لا تقم أبداً بتدوير الطرف للداخل إذا وُجد اشتباه بكسر عنق الفخذ أو خلع الورك.',
    diagramTitle: 'تصوير الحوض AP مع دوران داخلي 15°–20°',
    diagramCaption: 'توسيط MSP؛ تدوير الساقين للداخل 15°–20°؛ CR بين ASIS والارتفاق العاني.',
  },
  'pelvis-hip-frog': {
    positionName: 'تصوير الورك الجانبي الأحادي - وضعية الضفدع (Frog-Leg Lateral Hip)',
    sid: '100 سم (40 بوصة)',
    centralRayAngle: 'عمودية (0°)',
    centralRayLocation: 'عنق الفخذ (~2.5 سم أسفل منتصف الخط بين ASIS والارتفاق العاني)',
    imageReceptorSize: '24 × 30 سم (10 × 12 بوصة)',
    imageReceptorOrientation: 'عرضي (Landscape)',
    gridUsage: 'شبكة الطاولة (Grid / Table Bucky)',
    respirationInstruction: 'إيقاف التنفس',
    collimationNote: 'تحديد الحقل ليشمل الحقّ ورأس وعنق الفخذ والجزء القريب من الجسم',
    patientPosition:
      'مستلقياً على الظهر (للمرضى غير المصابين برضوض حادة فقط).',
    partPosition:
      'ثني ركبة وورك الجانب المصاب وإبعاد الفخذ ~45° عن العمودي مع إسناد باطن القدم على الجهة الإنسية للركبة المقابلة.',
    anatomyDemonstrated: [
      'منظر جانبي لرأس الفخذ وعنقه ومنطقة المدورين',
      'الحقّ (Acetabulum) وتمفصل الورك',
    ],
    imageEvaluationCriteria: [
      'وضوح رأس وعنق الفخذ بالوضع الجانبي دون قصر شديد.',
      'ظهور المدور الصغير على الحافة الخلفية الإنسية.',
      'شمول كامل الحقّ وأعلى الفخذ.',
    ],
    commonPositioningErrors: [
      {
        error: 'عدم كفاية إبعاد الفخذ (<40°)',
        appearance: 'يبقى عنق الفخذ مقصّراً وأقرب لوضعية AP.',
        correction: 'إبعاد الفخذ ~45° عن العمودي مع الحفاظ على استواء الحوض دون انقلابه.',
      },
    ],
    clinicalNotes:
      'تُمنع هذه الوضعية في إصابات الورك الحادة أو الاشتباه بكسر عنق الفخذ — يُستعاض عنها بوضعية Danelius-Miller الجانبية عبر الطاولة.',
    diagramTitle: 'إعداد وضعية الضفدع الجانبية لمفصل الورك',
    diagramCaption: 'ثني وإبعاد الورك المصاب ~45°؛ أشعة عمودية على عنق الفخذ.',
  },
};

export function localizeBodyPart(part: BodyPart, lang: AppLanguage): BodyPart {
  if (lang === 'en') return part;
  const ar = BODY_PARTS_AR[part.id];
  if (!ar) return part;
  return {
    ...part,
    name: ar.name,
    summary: ar.summary,
  };
}

export function localizeProjection(
  proj: Projection,
  lang: AppLanguage
): Projection {
  if (lang === 'en') return proj;
  const ar = PROJECTIONS_AR[proj.id];
  if (!ar) return proj;

  return {
    ...proj,
    positionName: ar.positionName,
    technicalFactors: {
      ...proj.technicalFactors,
      sid: ar.sid,
      centralRayAngle: ar.centralRayAngle,
      centralRayLocation: ar.centralRayLocation,
      imageReceptorSize: ar.imageReceptorSize,
      gridUsage: ar.gridUsage,
      respirationInstruction: ar.respirationInstruction,
      collimationNote: ar.collimationNote,
    },
    technique: {
      ...proj.technique,
      patientPosition: ar.patientPosition,
      partPosition: ar.partPosition,
      anatomyDemonstrated: ar.anatomyDemonstrated,
      imageEvaluationCriteria: ar.imageEvaluationCriteria,
      commonPositioningErrors: ar.commonPositioningErrors,
      clinicalNotes: ar.clinicalNotes,
    },
    educationalImages: proj.educationalImages.map((img, idx) =>
      idx === 0
        ? {
            ...img,
            title: ar.diagramTitle,
            caption: ar.diagramCaption,
          }
        : img
    ),
  };
}
