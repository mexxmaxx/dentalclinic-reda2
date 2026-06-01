import { Patient, LabOrder, Appointment, MessageTemplate, ClinicConfig } from './types';

export const INITIAL_CLINIC_CONFIG: ClinicConfig = {
  branch1Name: "العيادة الرئيسية (الوسط)",
  branch2Name: "العيادة الفرعية (بوابة النصر)",
  doctorName: "د. أحمد خليل"
};

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: "pat_1",
    name: "محمد السيد عبد الرحمن",
    phone: "01001234567",
    clinicBranch: "branch_1",
    totalSessions: 18,
    completedSessions: 8,
    startDate: "2025-09-15",
    nextAppointmentDate: "2026-05-27",
    nextAppointmentTime: "10:00",
    status: "active",
    treatmentPlan: "تقويم معدني تقليدي فك علوي وسفلي لتعديل الازدحام وتصحيح العضة العميقة.",
    totalCost: 15000,
    paidAmount: 7500,
    notes: "المريض ملتزم جداً بنظافة الأسنان. لا توجد التهابات لثة. سنبدأ مرحلة الشد المطاطي الجانبي الشهر القادم.",
    sessionsHistory: [
      { id: "s_1_1", date: "2025-09-15", description: "تركيب البراكيت السفلية والعلوية مع سلك مقاس 0.14 NiTi", phase: "جلسة التركيب", cost: 3000 },
      { id: "s_1_2", date: "2025-10-18", description: "تنشيط وتغيير السلك إلى 0.16 NiTi مع إضافة مطاط خفيف", phase: "تعديل سلك وتنشيط", cost: 500 },
      { id: "s_1_3", date: "2025-11-20", description: "تغيير سلك السفلي لتعديل دوران الضاحك الأول الأيسر", phase: "دوران الأسنان", cost: 500 },
      { id: "s_1_4", date: "2025-12-24", description: "تغيير إلى سلك ستيل 16x22 لتمهيد الإغلاق", phase: "سلك ستيل صلب", cost: 500 },
      { id: "s_1_5", date: "2026-01-28", description: "أخذ مقاسات وتعديل زوايا البراكيت للثنايا الأمامية", phase: "إعادة إلصاق براكيت", cost: 1000 },
      { id: "s_1_6", date: "2026-02-25", description: "تفعيل السلاسل المطاطية (Power Chain) لإغلاق الفراغات الأمامية", phase: "سلسلة مطاطية لإغلاق الفراغ", cost: 500 },
      { id: "s_1_7", date: "2026-03-24", description: "استمرار إغلاق الفراغات مع وضع مطاط فكي صنف ثاني", phase: "شد فكي خارجي", cost: 1000 },
      { id: "s_1_8", date: "2026-04-28", description: "فحص الإطباق، والشد على السلك الخلفي لترصيف الأرجاء", phase: "متابعة عامة وتنظيف أولي", cost: 500 }
    ],
    photos: [
      {
        id: "p_1_1",
        date: "2025-09-15",
        title: "صورة أولية قبل بدء التقويم",
        category: "before",
        imageBlob: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=400"
      },
      {
        id: "p_1_2",
        date: "2026-02-25",
        title: "حالة الإغلاق (الأسبوع 24)",
        category: "progress",
        imageBlob: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&q=80&w=400"
      }
    ]
  },
  {
    id: "pat_2",
    name: "سارة أحمد محمود",
    phone: "01112345678",
    clinicBranch: "branch_1",
    totalSessions: 18,
    completedSessions: 12,
    startDate: "2025-05-10",
    nextAppointmentDate: "2026-05-27",
    nextAppointmentTime: "11:30",
    status: "active",
    treatmentPlan: "تقويم شفاف (Aligners) لإصلاح بروز الأسنان العلوية وفراغات طفيفة بالفك السفلي.",
    totalCost: 24000,
    paidAmount: 18000,
    notes: "ملتزمة بارتداء القوالب ٢٢ ساعة يومياً. تقدم ممتاز جداً يطابق التخطيط الرقمي تماماً.",
    sessionsHistory: [
      { id: "s_2_1", date: "2025-05-10", description: "أخذ الطبعة الرقمية وعمل الـ 3D Setup مع تسليم أول ٣ قوالب", phase: "أخذ المقاسات وبداية العلاج", cost: 6000 },
      { id: "s_2_2", date: "2025-08-12", description: "تسليم القوالب من ٤ إلى ٨ والمراجعة الدورية لمرابط التيشمنت", phase: "تسليم قوالب ومتابعة مرابط", cost: 4000 },
      { id: "s_2_3", date: "2025-11-15", description: "تسليم القوالب من ٩ إلى ١٢ وفحص نقاط التلامس الخلفية", phase: "فحص الإطباق و تسليم قوالب", cost: 4000 },
      { id: "s_2_4", date: "2026-02-20", description: "عمل صنفرة بسيطة بين الأسنان IPR وتثبيت نقاط تاتشمنت جديدة", phase: "صنفرة الأسنان الفكية IPR", cost: 4000 }
    ],
    photos: [
      {
        id: "p_2_1",
        date: "2025-05-10",
        title: "قبل البدء بالتقويم الشفاف",
        category: "before",
        imageBlob: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=400"
      }
    ]
  },
  {
    id: "pat_3",
    name: "نورا محمود علي",
    phone: "01223456789",
    clinicBranch: "branch_2",
    totalSessions: 12,
    completedSessions: 3,
    startDate: "2026-02-01",
    nextAppointmentDate: "2026-05-28",
    nextAppointmentTime: "09:00",
    status: "active",
    treatmentPlan: "تقويم تجميلي سيراميك للفك العلوي فقط متناسق مع لون السن الطبيعي.",
    totalCost: 11000,
    paidAmount: 4000,
    notes: "هناك كسر متكرر في براكيت الأنياب العلوية بسبب الضغط الزائد أثناء الأكل. تم تحذيرها مجدداً.",
    sessionsHistory: [
      { id: "s_3_1", date: "2026-02-01", description: "تركيب حافظة المسافة والبراكيت الخزفية (السيراميك)", phase: "تركيب التقويم الخزفي", cost: 3000 },
      { id: "s_3_2", date: "2026-03-05", description: "إصلاح البراكيت المكسورة على السن ٢٣ وتغيير الأربطة إلى لون شفاف", phase: "إصلاح براكيت مكسورة", cost: 500 },
      { id: "s_3_3", date: "2026-04-10", description: "تنشيط السلك وتغيير المطاط وتنبيهها لتجنب الأطعمة الصلبة", phase: "جلسة المتابعة الثالثة", cost: 500 }
    ],
    photos: []
  },
  {
    id: "pat_4",
    name: "عمر حسن البغدادي",
    phone: "01334567890",
    clinicBranch: "branch_2",
    totalSessions: 24,
    completedSessions: 20,
    startDate: "2024-06-15",
    nextAppointmentDate: "2026-05-28",
    nextAppointmentTime: "14:00",
    status: "pending",
    treatmentPlan: "تقويم فكي هجين لعلاج العضة المفتوحة وتراجع الفك السفلي الشديد بدون جراحة.",
    totalCost: 18000,
    paidAmount: 16000,
    notes: "المريض تغيب عن موعد الشهر الماضي. يحتاج متابعة حثيثة للانتهاء من الفك السفلي وتركيب المثبت قريباً.",
    sessionsHistory: [
      { id: "s_4_1", date: "2024-06-15", description: "تركيب جهاز توسيع الفك العلوي السريع هيربست", phase: "جهاز توسيع فكي", cost: 5000 },
      { id: "s_4_2", date: "2024-12-10", description: "إزالة جهاز التوسيع وبدء رص الأسنان بواسطة البراكيت المعدنية", phase: "تركيب براكيت معدني", cost: 6000 },
      { id: "s_4_3", date: "2025-06-20", description: "جلسات شد شهرية متعددة لتقريب وتسكير العضة المفتوحة", phase: "إغلاق العضة المفتوحة", cost: 5000 }
    ],
    photos: []
  },
  {
    id: "pat_5",
    name: "ريم خالد الهاشمي",
    phone: "01445678901",
    clinicBranch: "branch_1",
    totalSessions: 15,
    completedSessions: 5,
    startDate: "2025-12-01",
    nextAppointmentDate: "2026-06-03",
    nextAppointmentTime: "11:00",
    status: "active",
    treatmentPlan: "علاج تزاحم متوسط في الفك السفلي وقفل المسافات بالفك العلوي بعد خلع الضاحك الأول.",
    totalCost: 14000,
    paidAmount: 5000,
    notes: "التئام مكان الخلع ممتاز جداً. تم البدء في سحب الناب اللساني إلى مكان الترصيف الطبيعي.",
    sessionsHistory: [],
    photos: []
  },
  {
    id: "pat_6",
    name: "كريم سامي رضوان",
    phone: "01556789012",
    clinicBranch: "branch_1",
    totalSessions: 12,
    completedSessions: 12,
    startDate: "2025-05-01",
    nextAppointmentDate: "2026-05-05",
    nextAppointmentTime: "13:00",
    status: "completed",
    treatmentPlan: "تقويم وقائي سريع للطفل لإصلاح الفقد المبكر والأسنان المنطمرة.",
    totalCost: 8000,
    paidAmount: 8000,
    notes: "تم فك التقويم بالكامل ووضع مثبت هاولي السلكي المتحرك. الأسنان مستقرة والمريض سعيد جداً بالنتيجة.",
    sessionsHistory: [
      { id: "s_6_1", date: "2025-05-01", description: "تركيب الجهاز مع حافظة المسافة المخصصة", phase: "جلسة البدء", cost: 4000 },
      { id: "s_6_2", date: "2025-10-10", description: "جلسات تعديل وتوسيع وشد مستمر لحين بزوغ الأسنان بنجاح", phase: "ترصيف وتوسيع", cost: 3000 },
      { id: "s_6_3", date: "2026-05-05", description: "إزالة الحافظة والتقويم وتسليم مثبت هاولي الشفاف والعلوي السلكي", phase: "تسليم المثبت والإنهاء", cost: 1000 }
    ],
    photos: [
      {
        id: "p_6_1",
        date: "2025-05-01",
        title: "قبل التقويم الوقائي",
        category: "before",
        imageBlob: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=400"
      },
      {
        id: "p_6_2",
        date: "2026-05-05",
        title: "بعد انتهاء الترصيف والحالة ممتازة",
        category: "after",
        imageBlob: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&q=80&w=400"
      }
    ]
  }
];

export const INITIAL_LAB_ORDERS: LabOrder[] = [
  {
    id: "lab_1",
    patientName: "محمد رضا عبد العال",
    labName: "معمل النيل الرقمي (القاهرة)",
    orderType: "تاج (كراون) زركونيا طبيعي ثلاثي الأبعاد",
    orderDate: "2026-05-20",
    expectedDeliveryDate: "2026-05-27",
    status: "ready",
    cost: 1500,
    paid: true,
    notes: "لون A2 طبيعي مع تفاصيل شفافة ممتازة عند الأطراف. تم تلميع السطح بشكل جيد جداً."
  },
  {
    id: "lab_2",
    patientName: "فاطمة علي الدسوقي",
    labName: "معمل الدلتا لتعويضات الأسنان",
    orderType: "طقم كامل أكريليك للفكين مع أسنان إيفوكلار",
    orderDate: "2026-05-22",
    expectedDeliveryDate: "2026-05-29",
    status: "wip",
    cost: 3200,
    paid: false,
    notes: "يُرجى ضبط شمع الإطباق ومراعاة ارتفاع خط الابتسامة وتجربة الطقم في العيادة أولاً."
  },
  {
    id: "lab_3",
    patientName: "كريم سامي رضوان",
    labName: "معمل النيل الرقمي (القاهرة)",
    orderType: "جسر ثلاثي زيركون (Bridge 14-15-16)",
    orderDate: "2026-05-24",
    expectedDeliveryDate: "2026-05-30",
    status: "wip",
    cost: 2800,
    paid: false,
    notes: "مستوى التحضير عميق عند خط اللثة، الرجاء العناية التامة بنعومة الحواف الفوق لثوية."
  },
  {
    id: "lab_4",
    patientName: "حسن مصطفى الصاوي",
    labName: "معمل الشروق لتقويم وتجميل الأسنان",
    orderType: "مثبت هاولي سلكي (Hawley Retainer) فك سفلي",
    orderDate: "2026-05-25",
    expectedDeliveryDate: "2026-05-28",
    status: "pending",
    cost: 600,
    paid: true,
    notes: "سلك فولاذي مقاوم للصدأ مقاس 0.8 مع تفريغ ممتاز وحواف ناعمة لمنع التهاب اللسان."
  },
  {
    id: "lab_5",
    patientName: "منى سعيد الغامدي",
    labName: "معمل الدلتا لتعويضات الأسنان",
    orderType: "عدسات بورسلين فينيير (عدد ٦ أسنان أمامية)",
    orderDate: "2026-05-18",
    expectedDeliveryDate: "2026-05-26",
    status: "delivered",
    actualDeliveryDate: "2026-05-26",
    cost: 5400,
    paid: true,
    notes: "لون BL2 هوليوود سمايل فائق البياض. تم تسليمها للطبيب والتركيب تم بنجاح وسعادة غامرة."
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: "app_1",
    patientId: "pat_1",
    patientName: "محمد السيد عبد الرحمن",
    patientPhone: "01001234567",
    date: "2026-05-27",
    time: "10:00",
    type: "ortho_session",
    clinicBranch: "branch_1",
    status: "scheduled",
    notes: "جلسة شد وتفعيل السلاسل المطاطية للفكين"
  },
  {
    id: "app_2",
    patientId: "pat_2",
    patientName: "سارة أحمد محمود",
    patientPhone: "01112345678",
    date: "2026-05-27",
    time: "11:30",
    type: "ortho_session",
    clinicBranch: "branch_1",
    status: "scheduled",
    notes: "تسليم قالب رقم ١٣ وفحص الحركة ومستوى الترصيف"
  },
  {
    id: "app_3",
    patientId: "pat_3",
    patientName: "نورا محمود علي",
    patientPhone: "01223456789",
    date: "2026-05-28",
    time: "09:00",
    type: "ortho_session",
    clinicBranch: "branch_2",
    status: "scheduled",
    notes: "إعادة لصق البراكيت المكسورة على الناب الأيسر وتغيير الأربطة"
  },
  {
    id: "app_4",
    patientId: "pat_4",
    patientName: "عمر حسن البغدادي",
    patientPhone: "01334567890",
    date: "2026-05-28",
    time: "14:00",
    type: "ortho_session",
    clinicBranch: "branch_2",
    status: "scheduled",
    notes: "تفعيل جهاز التوسيع وفحص استقرار الدعامة الفكية"
  },
  {
    id: "app_5",
    patientId: "pat_5",
    patientName: "ريم خالد الهاشمي",
    patientPhone: "01445678901",
    date: "2026-06-03",
    time: "11:00",
    type: "ortho_session",
    clinicBranch: "branch_1",
    status: "scheduled",
    notes: "جلسة المتابعة الدورية للتقويم وفحص مساحة الخلع"
  },
  {
    id: "app_6",
    patientName: "فاطمة علي الدسوقي",
    patientPhone: "01123456781",
    date: "2026-05-29",
    time: "15:00",
    type: "fitting",
    clinicBranch: "branch_1",
    status: "scheduled",
    notes: "محاولة تجربة وضبط شمع طقم مريض التركيبات التجميلية"
  },
  {
    id: "app_7",
    patientId: "pat_6",
    patientName: "كريم سامي رضوان",
    patientPhone: "01556789012",
    date: "2026-05-05",
    time: "13:00",
    type: "consultation",
    clinicBranch: "branch_1",
    status: "attended",
    notes: "جلسة الفحص النهائي وإزالة أجهزة التقويم بنجاح"
  }
];

export const INITIAL_TEMPLATES: MessageTemplate[] = [
  {
    id: "temp_1",
    title: "🔔 تذكير بموعد جلسة التقويم",
    category: "reminder",
    text: "مرحباً يا [name] 🦷💐\nنود تذكيرك بموعدك القادم لجلسة التقويم غداً [next_date] الساعة [time].\nطبيبك: [doctor] يرحب بك دائماً.\nفي حال رغبتك في التأجيل أو الاستفسار يرجى مراسلتنا مسبقاً.\nنتمنى لك ابتسامة مشرقة وجميلة داِئماً! ✨"
  },
  {
    id: "temp_2",
    title: "🌸 متابعة وسؤال عن الألم بعد الجلسة",
    category: "followup",
    text: "عزيزي المريض [name] 🦷✨\nالحمد لله على السلامة اليوم بعد جلسة شد وتنشيط التقويم رقم [session].\n\nنود تذكيرك بأن الشعور بضغط خفيف أو ألم بسيط في أول ٢٤ ساعة طبيعي جداً ويدل على حركة الأسنان الصحيحة. تجنب المأكولات الصلبة واستخدم المسكن عند الضرورة.\n\nلو لديك أي استفسار يسعدنا الرد عليك فوراً. طاب يومك! @[doctor]"
  },
  {
    id: "temp_3",
    title: "🔬 إشعار جاهزية تركيبة المعمل والتركيب",
    category: "lab_ready",
    text: "أهلاً بك يا [name] 🦷🎉\nنبشرك بأن تركيبتك التجميلية المخصصة قد وصلت من المعمل الرقمي بجودة ممتازة وحسب المواصفات المحددة!\n\nيسعدنا حجز موعد التركيب والمطابقة لك قريباً. يرجى إفادتنا بالأوقات المناسبة لزيارتنا بالعيادة.\nدمت في صحة وسعادة وعافية! 💎"
  },
  {
    id: "temp_4",
    title: "💰 تذكير سداد قسط أو دفعة التقويم",
    category: "installment",
    text: "مرحباً يا [name] 🦷💵\nنرجو تذكيرك بالدفعة أو القسط المالي المستحق في الجلسة للمرحلة الحالية من علاج التقويم.\n\n- المبلغ الإجمالي المسدد حتى الآن: [paid] ج.م\n- المبلغ المتبقي المستحق: [remaining] ج.م\n\nتسهيلاً للإجراءات يرجى تحضير الدفعة في موعد جلستك القادمة. شكراً جزيلاً لتفهمك وتعاونك 🙏🌸"
  }
];
