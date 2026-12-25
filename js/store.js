const STORAGE_KEY = 'hassan_mohammed_platform_v1';

const DEFAULT_SUBJECTS = [
  {
    id: 'subj-1',
    name: 'طبيعيات',
    icon: '⚛️',
    description: 'أساسيات الفيزياء والظواهر الطبيعية والقوانين العلمية.',
    handouts: [
      { id: 'h-101', title: 'ملزمة الفصل الأول: الحركة والقوة', description: 'شرح مفصل لقوانين نيوتن مع أمثلة محلولة', pages: 18 },
      { id: 'h-102', title: 'ملزمة الفصل الثاني: الطاقة والشغل', description: 'ملخص القوانين والمسائل الوزارية', pages: 22 }
    ]
  },
  {
    id: 'subj-2',
    name: 'رياضيات',
    icon: '📐',
    description: 'الجبر، الهندسة، التفاضل والتكامل بأسلوب مبسط.',
    handouts: [
      { id: 'h-201', title: 'ملزمة الأعداد المركبة', description: 'تمارين شاملة وحلول نموذجية', pages: 24 },
      { id: 'h-202', title: 'ملزمة التفاضل والمشتقات', description: 'قواعد الاشتقاق وتطبيقاتها الهندسية', pages: 30 }
    ]
  },
  {
    id: 'subj-3',
    name: 'إنكليزي',
    icon: '🔤',
    description: 'القواعد، المفردات، القطع الاستيعابية والإنشاء.',
    handouts: [
      { id: 'h-301', title: 'ملزمة القواعد الشاملة (الوحدة 1-4)', description: 'الأزمنة، المبني للمجهول، والشرطية', pages: 20 },
      { id: 'h-302', title: 'ملزمة الإنشاءات والقطع الوزارية', description: 'نماذج جاهزة ومترجمة', pages: 16 }
    ]
  },
  {
    id: 'subj-4',
    name: 'عربي',
    icon: '📖',
    description: 'قواعد اللغة العربية، الأدب والنصوص، والإملاء.',
    handouts: [
      { id: 'h-401', title: 'ملزمة الاستفهام والنفي', description: 'إعراب أسماء الاستفهام وأدوات النفي', pages: 26 },
      { id: 'h-402', title: 'ملزمة الأدب والشعراء', description: 'ملخص حياة الشعراء والقصائد المطلوبة', pages: 19 }
    ]
  },
  {
    id: 'subj-5',
    name: 'إسلامية',
    icon: '🕌',
    description: 'التفسير، الأحاديث النبوية الشريفة، والأحكام.',
    handouts: [
      { id: 'h-501', title: 'ملزمة أحكام التلاوة والتفسير', description: 'شرح السور المقررة ومعاني الكلمات', pages: 15 },
      { id: 'h-502', title: 'ملزمة الأحاديث والأبحاث', description: 'شرح الأحاديث النبوية والتهذيب', pages: 14 }
    ]
  },
  {
    id: 'subj-6',
    name: 'كهرباء',
    icon: '⚡',
    description: 'الدوائر الكهربائية، قانون أوم، التيار المتناوب والمستمر.',
    handouts: [
      { id: 'h-601', title: 'ملزمة أساسيات الدوائر الكهربائية', description: 'قانون أوم وربط التوالي والتوازي', pages: 21 },
      { id: 'h-602', title: 'ملزمة التيار المتناوب والمحولات', description: 'مسائل عملية ومخططات الدوائر', pages: 25 }
    ]
  },
  {
    id: 'subj-7',
    name: 'مبادئ حاسوب',
    icon: '💻',
    description: 'مفاهيم الحاسوب الأساسية، الأنظمة العددية، والمنطق.',
    handouts: [
      { id: 'h-701', title: 'ملزمة الأنظمة العددية والتحويلات', description: 'الثنائي، الثماني، العشري، والسادس عشر', pages: 17 },
      { id: 'h-702', title: 'ملزمة البوابات المنطقية', description: 'جداول الحقيقة وتبسيط الدوائر', pages: 20 }
    ]
  },
  {
    id: 'subj-8',
    name: 'مبادئ اتصالات',
    icon: '📡',
    description: 'نقل البيانات، الإشارات التماثلية والرقمية، والتضمين.',
    handouts: [
      { id: 'h-801', title: 'ملزمة الإشارات والتضمين AM/FM', description: 'مفاهيم التردد والنطاق الترددي', pages: 23 },
      { id: 'h-802', title: 'ملزمة وسائط النقل والشبكات', description: 'الألياف الضوئية والاتصالات اللاسلكية', pages: 18 }
    ]
  },
  {
    id: 'subj-9',
    name: 'تطبيقات الحاسوب',
    icon: '📊',
    description: 'برامج الأوفيس، معالجة النصوص، الجداول، وقواعد البيانات.',
    handouts: [
      { id: 'h-901', title: 'ملزمة Microsoft Word & Excel', description: 'الدوال الحسابية وتنسيق المستندات', pages: 22 },
      { id: 'h-902', title: 'ملزمة قواعد البيانات Access', description: 'تصميم الجداول والاستعلامات', pages: 19 }
    ]
  },
  {
    id: 'subj-10',
    name: 'تجميع الحاسوب',
    icon: '🛠️',
    description: 'مكونات الحاسوب المادية، الصيانة، وتنصيب الأنظمة.',
    handouts: [
      { id: 'h-1001', title: 'ملزمة اللوحة الأم والمعالج والذاكرة', description: 'التعرف على القطع وطريقة التركيب', pages: 24 },
      { id: 'h-1002', title: 'ملزمة صيانة الأعطال وتنصيب النظام', description: 'تشخيص الأعطال الشائعة وإصلاحها', pages: 20 }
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
  }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'انطلاق منصة HASSAN MOHAMMED بحلتها الجديدة!',
    body: 'أهلاً بكم طلابنا الأعزاء في منصة HASSAN MOHAMMED التعليمية. تم توفير جميع الملازم الدراسية للمواد العشر مع غرفة السشن الدراسي ولوحة أبطال الدراسة لتحفيزكم على التفوق.',
    publisher: 'إدارة المنصة',
    date: '2026-12-25 09:00',
    read: false
  },
  {
    id: 'ann-2',
    title: 'موعد المراجعة الشاملة لمادة الكهرباء',
    body: 'يرجى من جميع الطلبة مراجعة ملزمة أساسيات الدوائر الكهربائية قبل جلسة النقاش القادمة، والتأكد من حل التمارين في نهاية الملزمة.',
    publisher: 'أ. محمد جاسم (مدرس الكهرباء)',
    date: '2026-12-24 17:30',
    read: false
  }
];

const DEFAULT_COMPLAINTS = [
  {
    id: 'cmp-1',
    senderName: 'أحمد علي',
    type: 'مقترح',
    title: 'إضافة ملازم مراجعة مركزة',
    message: 'نتمنى إضافة ملازم مراجعة مركزة قبل الامتحانات النهائية لمادة الرياضيات والطبيعيات.',
    date: '2026-12-24 14:20',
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
