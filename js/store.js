const STORAGE_KEY = 'hassan_mohammed_platform_v2';

const DEFAULT_SUBJECTS = [
  {
    id: 'subj-1',
    name: 'طبيعيات',
    icon: '⚛️',
    description: 'أساسيات الفيزياء والظواهر الطبيعية والقوانين العلمية.',
    handouts: [
      { id: 'h-101', title: 'ملزمة الفصل الأول: الحركة والقوة', description: 'شرح مفصل لقوانين نيوتن مع أمثلة محلولة', pages: 18 },
      { id: 'h-102', title: 'ملزمة الفصل الثاني: الطاقة والشغل', description: 'ملخص القوانين والمسائل الوزارية', pages: 22 },
      { id: 'h-103', title: 'ملزمة المراجعة المركزة للطبيعيات', description: 'أهم الأسئلة الوزارية مع الحلول النموذجية', pages: 14 }
    ]
  },
  {
    id: 'subj-2',
    name: 'رياضيات',
    icon: '📐',
    description: 'الجبر، الهندسة، التفاضل والتكامل بأسلوب مبسط.',
    handouts: [
      { id: 'h-201', title: 'ملزمة الأعداد المركبة', description: 'تمارين شاملة وحلول نموذجية', pages: 24 },
      { id: 'h-202', title: 'ملزمة التفاضل والمشتقات', description: 'قواعد الاشتقاق وتطبيقاتها الهندسية', pages: 30 },
      { id: 'h-203', title: 'ملزمة التكامل غير المحدد والمحدد', description: 'طرق التكامل مع أمثلة تطبيقية', pages: 26 }
    ]
  },
  {
    id: 'subj-3',
    name: 'إنكليزي',
    icon: '🔤',
    description: 'القواعد، المفردات، القطع الاستيعابية والإنشاء.',
    handouts: [
      { id: 'h-301', title: 'ملزمة القواعد الشاملة (الوحدة 1-4)', description: 'الأزمنة، المبني للمجهول، والشرطية', pages: 20 },
      { id: 'h-302', title: 'ملزمة الإنشاءات والقطع الوزارية', description: 'نماذج جاهزة ومترجمة للامتحان', pages: 16 },
      { id: 'h-303', title: 'ملزمة المفردات والإملاء', description: 'أهم المرادفات والمعاكسات المطلوبة', pages: 12 }
    ]
  },
  {
    id: 'subj-4',
    name: 'عربي',
    icon: '📖',
    description: 'قواعد اللغة العربية، الأدب والنصوص، والإملاء.',
    handouts: [
      { id: 'h-401', title: 'ملزمة الاستفهام والنفي', description: 'إعراب أسماء الاستفهام وأدوات النفي', pages: 26 },
      { id: 'h-402', title: 'ملزمة الأدب والشعراء', description: 'ملخص حياة الشعراء والقصائد المطلوبة', pages: 19 },
      { id: 'h-403', title: 'ملزمة التقديم والتأخير والمدح والذم', description: 'شواهد شعرية وإعرابات نموذجية', pages: 18 }
    ]
  },
  {
    id: 'subj-5',
    name: 'إسلامية',
    icon: '🕌',
    description: 'التفسير، الأحاديث النبوية الشريفة، والأحكام.',
    handouts: [
      { id: 'h-501', title: 'ملزمة أحكام التلاوة والتفسير', description: 'شرح السور المقررة ومعاني الكلمات', pages: 15 },
      { id: 'h-502', title: 'ملزمة الأحاديث والأبحاث', description: 'شرح الأحاديث النبوية والتهذيب', pages: 14 },
      { id: 'h-503', title: 'ملزمة القصص القرآني والعبر', description: 'أسئلة وزارية محلولة ومختصرة', pages: 11 }
    ]
  },
  {
    id: 'subj-6',
    name: 'كهرباء',
    icon: '⚡',
    description: 'الدوائر الكهربائية، قانون أوم، التيار المتناوب والمستمر.',
    handouts: [
      { id: 'h-601', title: 'ملزمة أساسيات الدوائر الكهربائية', description: 'قانون أوم وربط التوالي والتوازي', pages: 21 },
      { id: 'h-602', title: 'ملزمة التيار المتناوب والمحولات', description: 'مسائل عملية ومخططات الدوائر', pages: 25 },
      { id: 'h-603', title: 'ملزمة الحث الكهرومغناطيسي والمولدات', description: 'شرح القوانين مع مسائل محلولة', pages: 19 }
    ]
  },
  {
    id: 'subj-7',
    name: 'مبادئ حاسوب',
    icon: '💻',
    description: 'مفاهيم الحاسوب الأساسية، الأنظمة العددية، والمنطق.',
    handouts: [
      { id: 'h-701', title: 'ملزمة الأنظمة العددية والتحويلات', description: 'الثنائي، الثماني، العشري، والسادس عشر', pages: 17 },
      { id: 'h-702', title: 'ملزمة البوابات المنطقية', description: 'جداول الحقيقة وتبسيط الدوائر', pages: 20 },
      { id: 'h-703', title: 'ملزمة أنظمة التشغيل والبرمجيات', description: 'مقدمة في معمارية الحاسوب والذاكرة', pages: 15 }
    ]
  },
  {
    id: 'subj-8',
    name: 'مبادئ اتصالات',
    icon: '📡',
    description: 'نقل البيانات، الإشارات التماثلية والرقمية، والتضمين.',
    handouts: [
      { id: 'h-801', title: 'ملزمة الإشارات والتضمين AM/FM', description: 'مفاهيم التردد والنطاق الترددي', pages: 23 },
      { id: 'h-802', title: 'ملزمة وسائط النقل والشبكات', description: 'الألياف الضوئية والاتصالات اللاسلكية', pages: 18 },
      { id: 'h-803', title: 'ملزمة التضمين الرقمي ونقل البيانات', description: 'مقارنة بين الإشارات التماثلية والرقمية', pages: 16 }
    ]
  },
  {
    id: 'subj-9',
    name: 'تطبيقات الحاسوب',
    icon: '📊',
    description: 'برامج الأوفيس، معالجة النصوص، الجداول، وقواعد البيانات.',
    handouts: [
      { id: 'h-901', title: 'ملزمة Microsoft Word & Excel', description: 'الدوال الحسابية وتنسيق المستندات', pages: 22 },
      { id: 'h-902', title: 'ملزمة قواعد البيانات Access', description: 'تصميم الجداول والاستعلامات', pages: 19 },
      { id: 'h-903', title: 'ملزمة العروض التقديمية PowerPoint', description: 'إعداد الشرائح والحركات الاحترافية', pages: 13 }
    ]
  },
  {
    id: 'subj-10',
    name: 'تجميع الحاسوب',
    icon: '🛠️',
    description: 'مكونات الحاسوب المادية، الصيانة، وتنصيب الأنظمة.',
    handouts: [
      { id: 'h-1001', title: 'ملزمة اللوحة الأم والمعالج والذاكرة', description: 'التعرف على القطع وطريقة التركيب', pages: 24 },
      { id: 'h-1002', title: 'ملزمة صيانة الأعطال وتنصيب النظام', description: 'تشخيص الأعطال الشائعة وإصلاحها', pages: 20 },
      { id: 'h-1003', title: 'ملزمة إعدادات BIOS وتقسيم الأقراص', description: 'خطوات تهيئة الحاسوب الحديثة', pages: 15 }
    ]
  }
];

const DEFAULT_STUDENTS = [
  {
    id: 'stu-1',
    name: 'أحمد علي',
    username: 'ahmed',
    password: '123',
    gender: 'male',
    studyMinutes: 195 // 3 ساعات و15 دقيقة
  },
  {
    id: 'stu-2',
    name: 'زينب حسن',
    username: 'zainab',
    password: '123',
    gender: 'female',
    studyMinutes: 160 // 2 ساعة و40 دقيقة
  },
  {
    id: 'stu-3',
    name: 'مصطفى كريم',
    username: 'mustafa',
    password: '123',
    gender: 'male',
    studyMinutes: 110 // 1 ساعة و50 دقيقة
  },
  {
    id: 'stu-4',
    name: 'فاطمة زهير',
    username: 'fatima',
    password: '123',
    gender: 'female',
    studyMinutes: 95 // 1 ساعة و35 دقيقة
  },
  {
    id: 'stu-5',
    name: 'علي حسين',
    username: 'ali_h',
    password: '123',
    gender: 'male',
    studyMinutes: 75 // 1 ساعة و15 دقيقة
  },
  {
    id: 'stu-6',
    name: 'نور الهدى',
    username: 'noor',
    password: '123',
    gender: 'female',
    studyMinutes: 55 // 55 دقيقة
  },
  {
    id: 'stu-7',
    name: 'حسين علاء',
    username: 'hussein',
    password: '123',
    gender: 'male',
    studyMinutes: 35 // 35 دقيقة
  }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'انطلاق منصة HASSAN MOHAMMED بحلتها الجديدة!',
    body: 'أهلاً بكم طلابنا الأعزاء في منصة HASSAN MOHAMMED التعليمية. تم توفير جميع الملازم الدراسية للمواد العشر مع غرفة السشن الدراسي ولوحة أبطال الدراسة لتحفيزكم على التفوق.',
    publisher: 'إدارة المنصة',
    date: '2026-12-26 09:00',
    read: false
  },
  {
    id: 'ann-2',
    title: 'موعد المراجعة الشاملة لمادة الكهرباء',
    body: 'يرجى من جميع الطلبة مراجعة ملزمة أساسيات الدوائر الكهربائية قبل جلسة النقاش القادمة، والتأكد من حل التمارين في نهاية الملزمة.',
    publisher: 'أ. محمد جاسم (مدرس الكهرباء)',
    date: '2026-12-25 17:30',
    read: false
  },
  {
    id: 'ann-3',
    title: 'إضافة ملازم المراجعة المركزة للرياضيات والطبيعيات',
    body: 'تم رفع ملازم المراجعة المركزة للفصول الأولى في مادتي الرياضيات والطبيعيات مع نماذج الأسئلة الوزارية المحلولة.',
    publisher: 'د. سارة عبد الله (مدرسة الرياضيات)',
    date: '2026-12-24 14:15',
    read: false
  },
  {
    id: 'ann-4',
    title: 'تحدي أبطال الدراسة لهذا الأسبوع',
    body: 'سيتم تكريم أصحاب المراكز الثلاثة الأولى في لوحة أبطال الدراسة مع نهاية الأسبوع. استخدموا السشن الدراسي بتركيز!',
    publisher: 'إدارة المنصة',
    date: '2026-12-23 11:00',
    read: true
  }
];

const DEFAULT_COMPLAINTS = [
  {
    id: 'cmp-1',
    senderName: 'أحمد علي',
    type: 'مقترح',
    title: 'إضافة ملازم مراجعة مركزة',
    message: 'نتمنى إضافة ملازم مراجعة مركزة قبل الامتحانات النهائية لمادة الرياضيات والطبيعيات.',
    date: '2026-12-25 14:20',
    status: 'جديد'
  },
  {
    id: 'cmp-2',
    senderName: 'زينب حسن',
    type: 'طلب ملزمة',
    title: 'ملزمة تطبيقات الحاسوب العملية',
    message: 'يرجى توفير أمثلة إضافية لدوال برنامج Excel في قسم تطبيقات الحاسوب.',
    date: '2026-12-24 18:45',
    status: 'جديد'
  },
  {
    id: 'cmp-3',
    senderName: 'مصطفى كريم',
    type: 'مقترح',
    title: 'تحديات أسبوعية في السشن الدراسي',
    message: 'فكرة جميلة جداً أن يكون هناك تحدٍ أسبوعي بين الطلاب لزيادة الحماس في الدراسة.',
    date: '2026-12-23 16:10',
    status: 'جديد'
  }
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        subjects: parsed.subjects || DEFAULT_SUBJECTS,
        students: parsed.students || DEFAULT_STUDENTS,
        announcements: parsed.announcements || DEFAULT_ANNOUNCEMENTS,
        complaints: parsed.complaints || DEFAULT_COMPLAINTS,
        currentUserId: parsed.currentUserId || null,
        isAdminLoggedIn: Boolean(parsed.isAdminLoggedIn)
      };
    }
  } catch (e) {
    console.warn('Failed to load state:', e);
  }
  return {
    subjects: structuredClone(DEFAULT_SUBJECTS),
    students: structuredClone(DEFAULT_STUDENTS),
    announcements: structuredClone(DEFAULT_ANNOUNCEMENTS),
    complaints: structuredClone(DEFAULT_COMPLAINTS),
    currentUserId: null,
    isAdminLoggedIn: false
  };
}

let appState = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

function getCurrentUser() {
  if (!appState.currentUserId) return null;
  return appState.students.find(s => s.id === appState.currentUserId) || null;
}

function formatArabicStudyTime(totalMinutes) {
  const mins = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;

  if (hours === 0) {
    return `${rem} دقيقة`;
  }
  const hourWord = (hours >= 3 && hours <= 10) ? 'ساعات' : 'ساعة';
  if (rem === 0) {
    return `${hours} ${hourWord}`;
  }
  return `${hours} ${hourWord} و${rem} دقيقة`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
