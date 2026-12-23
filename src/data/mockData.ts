import { STORE_CONFIG } from '../config/store';
import { demoDoveProduct } from './demoProduct';
import type { Category, FaqItem, Order, Product, SiteContent } from '../types/store';

export const HERO_IMAGE = '/src/assets/images/hero_boshrakom_luxury_1797946538402.jpg';
export const IMG_OUD = '/src/assets/images/product_oud_noir_perfume_1797946538273.jpg';
export const IMG_ROSE = '/src/assets/images/product_rose_velvet_perfume_1797946539090.jpg';
export const IMG_SERUM = '/src/assets/images/product_gold_elixir_serum_1797946539091.jpg';
export const IMG_LIPSTICK = '/src/assets/images/product_velvet_lipstick_1797946540613.jpg';
export const IMG_CREAM = '/src/assets/images/product_silk_cream_jar_1797946537965.jpg';

export const initialCategories: Category[] = [
  {
    id: 'cat-perfumes',
    name: 'العطور الفاخرة',
    englishName: 'Fine Fragrances',
    slug: 'perfumes',
    description: 'توليفات عطرية متقنة تمزج بين نفحات العود الشرقي والزهور الناعمة.',
    image: IMG_OUD,
  },
  {
    id: 'cat-skincare',
    name: 'العناية بالبشرة',
    englishName: 'Skincare Rituals',
    slug: 'skincare',
    description: 'تركيبات لطيفة وغنية بالخلاصات الطبيعية لإشراقة متوازنة وهادئة.',
    image: IMG_SERUM,
  },
  {
    id: 'cat-makeup',
    name: 'مستحضرات التجميل',
    englishName: 'Beauty & Color',
    slug: 'makeup',
    description: 'ألوان مخملية راقية تبرز جمالك الطبيعي بثبات ولمسة ناعمة.',
    image: IMG_LIPSTICK,
  },
  {
    id: 'cat-sets',
    name: 'مجموعات الإهداء',
    englishName: 'Curated Sets',
    slug: 'sets',
    description: 'هدايا أنيقة منسّقة بعناية للمناسبات الخاصة وأحبائكم.',
    image: IMG_ROSE,
  },
];

export const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'عطر عود نوار الملكي',
    slug: 'oud-noir-royal',
    shortDescription: 'توليفة دافئة من العود المدخن والعنبر ولمسة فانيليا ناعمة.',
    description:
      'عطر للجنسين مصمم لحضور متوازن وعميق. يفتتح بنفحات البرغموت والفلفل الوردي، ثم يستقر على قلب من العود الفاخر والورد الدمشقي، ويُختتم بقاعدة دافئة من العنبر وخشب الصندل تدوم لساعات طويلة.',
    price: 85000,
    originalPrice: 98000,
    categoryId: 'cat-perfumes',
    brand: 'BOSHRakom Privé',
    image: IMG_OUD,
    variants: ['50 مل', '100 مل'],
    inStock: true,
    isBestSeller: true,
    isNew: false,
    isFeatured: true,
    notes: ['البرغموت', 'العود المدخن', 'العنبر الدافئ'],
    createdAt: '2026-12-01',
  },
  {
    id: 'prod-2',
    name: 'عطر روز فيلفيت',
    slug: 'rose-velvet-edp',
    shortDescription: 'نفحات زهرية أنثوية ناعمة من الورد الدمشقي والمسك الأبيض.',
    description:
      'عبير رقيق يجمع بين نقاء البتلات الصباحية ودفء المسك المخملي. خيار مثالي للاستخدام اليومي والمناسبات الهادئة لمن يفضلن الأناقة الناعمة.',
    price: 72000,
    categoryId: 'cat-perfumes',
    brand: 'Maison Lumière',
    image: IMG_ROSE,
    variants: ['50 مل', '100 مل'],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ['الكمثرى', 'الورد الدمشقي', 'المسك الأبيض'],
    createdAt: '2026-12-12',
  },
  {
    id: 'prod-3',
    name: 'إكسير الذهب للوجه',
    slug: 'gold-elixir-serum',
    shortDescription: 'سيروم نباتي خفيف يمنح البشرة إشراقة صحية وترطيباً عميقاً.',
    description:
      'تركيبة غنية بزيوت طبيعية مضغوطة على البارد وفيتامين E تساعد على تجديد مظهر البشرة وتهدئتها. سريع الامتصاص ولا يترك أثراً دهنياً، مناسب للاستخدام الصباحي والمسائي.',
    price: 48000,
    originalPrice: 56000,
    categoryId: 'cat-skincare',
    brand: 'Aurelia Botanicals',
    image: IMG_SERUM,
    variants: ['30 مل', '50 مل'],
    inStock: true,
    isBestSeller: true,
    isNew: false,
    isFeatured: true,
    notes: ['زيت الأرغان', 'فيتامين E', 'خلاصة البابونج'],
    createdAt: '2026-11-22',
  },
  {
    id: 'prod-4',
    name: 'أحمر شفاه مخملي – وردي داكن',
    slug: 'velvet-matte-lipstick-mauve',
    shortDescription: 'لون غني بلمسة مطفية ناعمة وترطيب يدوم طوال اليوم.',
    description:
      'أحمر شفاه بتركيبة كريمية تتحول إلى لمسة مخملية هادئة دون التسبب بجفاف الشفاه. يأتي في عبوة فاخرة بتفاصيل ذهبية ناعمة تناسب حقيبتك اليومية.',
    price: 26000,
    categoryId: 'cat-makeup',
    brand: 'Velours Paris',
    image: IMG_LIPSTICK,
    variants: ['01 وردي داكن', '02 توتي هادئ', '03 نود دافئ'],
    inStock: true,
    isBestSeller: true,
    isNew: true,
    isFeatured: true,
    notes: ['زبدة الشيا', 'زيت الجوجوبا', 'ثبات 8 ساعات'],
    createdAt: '2026-12-16',
  },
  {
    id: 'prod-5',
    name: 'كريم الحرير المرطب للوجه',
    slug: 'silk-moisture-cream',
    shortDescription: 'ترطيب يومي متوازن يمنح البشرة ملمساً ناعماً ومظهراً مشرقاً.',
    description:
      'كريم غني ومريح بقوام حريري يعزز حاجز البشرة الطبيعي ويحفظ رطوبتها طوال اليوم. مصمم خصيصاً للبشرة العادية والجافة والحساسة.',
    price: 42000,
    categoryId: 'cat-skincare',
    brand: 'Aurelia Botanicals',
    image: IMG_CREAM,
    variants: ['50 مل', '100 مل'],
    inStock: true,
    isBestSeller: false,
    isNew: true,
    isFeatured: false,
    notes: ['حمض الهيالورونيك', 'السيراميد', 'ماء الورد'],
    createdAt: '2026-12-18',
  },
  {
    id: 'prod-6',
    name: 'مجموعة الأناقة المسائية',
    slug: 'evening-elegance-set',
    shortDescription: 'تضم عطر عود نوار 50 مل وسيروم الإكسير الذهبي في علبة إهداء.',
    description:
      'هدية متكاملة تجمع بين عبير العود الفاخر وروتين العناية الليلية بالبشرة. تأتي مغلفة بتصميم بسيط وراقٍ باللونين البنفسجي الداكن والذهبي الشامبانيا.',
    price: 120000,
    originalPrice: 133000,
    categoryId: 'cat-sets',
    brand: 'BOSHRakom Privé',
    image: IMG_OUD,
    variants: ['تغليف كلاسيكي', 'تغليف مع بطاقة إهداء'],
    inStock: true,
    isBestSeller: false,
    isNew: true,
    isFeatured: true,
    notes: ['عود نوار 50 مل', 'إكسير الذهب 30 مل'],
    createdAt: '2026-12-19',
  },
  {
    id: 'prod-7',
    name: 'عطر عنبر المسك الأبيض',
    slug: 'amber-white-musk',
    shortDescription: 'عطر هادئ ونظيف يمزج بين المسك الصافي والياسمين الأبيض.',
    description:
      'اختيار مثالي لمحبي الروائح الراقية التي تترك انطباعاً نظيفاً ودافئاً. مناسب لأوقات العمل واللقاءات النهارية بفضل توازنه العطري اللطيف.',
    price: 68000,
    categoryId: 'cat-perfumes',
    brand: 'Maison Lumière',
    image: IMG_ROSE,
    variants: ['50 مل', '100 مل'],
    inStock: false,
    isBestSeller: false,
    isNew: false,
    isFeatured: false,
    notes: ['المسك الأبيض', 'الياسمين', 'خشب الأرز'],
    createdAt: '2026-11-10',
  },
  {
    id: 'prod-8',
    name: 'مجموعة الإشراقة الصباحية',
    slug: 'morning-glow-set',
    shortDescription: 'ثنائي العناية المتكامل: كريم الحرير المرطب وسيروم الذهب.',
    description:
      'روتين صباحي ومسائي بسيط في خطوتين يمنح بشرتك ترطيباً مستداماً ومظهراً حيوياً طبيعياً طوال فصول السنة.',
    price: 82000,
    originalPrice: 90000,
    categoryId: 'cat-sets',
    brand: 'Aurelia Botanicals',
    image: IMG_CREAM,
    variants: ['عبوة قياسية'],
    inStock: true,
    isBestSeller: false,
    isNew: false,
    isFeatured: false,
    notes: ['كريم الحرير 50 مل', 'إكسير الذهب 30 مل'],
    createdAt: '2026-11-28',
  },
  demoDoveProduct,
];

export const initialOrders: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'BR-1042',
    customer: {
      fullName: 'سارة عثمان',
      phone: '0912345678',
      state: 'الخرطوم',
      city: 'أمدرمان / الإسكان',
      address: 'الحارة 72، قرب السوق',
      paymentMethod: 'cod',
      notes: 'يفضل التوصيل مساءً',
    },
    items: [
      {
        productId: 'prod-1',
        productName: 'عطر عود نوار الملكي',
        variant: '100 مل',
        price: 85000,
        quantity: 1,
        image: IMG_OUD,
      },
      {
        productId: 'prod-4',
        productName: 'أحمر شفاه مخملي – وردي داكن',
        variant: '01 وردي داكن',
        price: 26000,
        quantity: 1,
        image: IMG_LIPSTICK,
      },
    ],
    total: 111000,
    status: 'new',
    createdAt: '2026-12-21T18:40:00Z',
  },
  {
    id: 'ord-1002',
    orderNumber: 'BR-1041',
    customer: {
      fullName: 'رندة محمد',
      phone: '0923456789',
      state: 'الخرطوم',
      city: 'الرياض',
      address: 'شارع المشتل، منزل 18',
      paymentMethod: 'bankak',
    },
    items: [
      {
        productId: 'prod-2',
        productName: 'عطر روز فيلفيت',
        variant: '50 مل',
        price: 72000,
        quantity: 1,
        image: IMG_ROSE,
      },
    ],
    total: 72000,
    status: 'processing',
    createdAt: '2026-12-20T14:15:00Z',
  },
  {
    id: 'ord-1003',
    orderNumber: 'BR-1040',
    customer: {
      fullName: 'تسنيم علي',
      phone: '0911223344',
      state: 'البحر الأحمر',
      city: 'بورتسودان / المطار',
      address: 'قرب الشارع الرئيسي',
      paymentMethod: 'bankak',
    },
    items: [
      {
        productId: 'prod-3',
        productName: 'إكسير الذهب للوجه',
        variant: '30 مل',
        price: 48000,
        quantity: 2,
        image: IMG_SERUM,
      },
    ],
    total: 96000,
    status: 'shipped',
    createdAt: '2026-12-19T10:05:00Z',
  },
];

export const initialSiteContent: SiteContent = {
  brandName: STORE_CONFIG.brandName,
  heroEyebrow: 'مجموعة الموسم المختارة',
  heroTitle: 'أناقة العطور والجمال في أبسط صورها',
  heroSubtitle:
    'تشكيلة منتقاة بعناية من العطور الفاخرة ومستحضرات العناية والتجميل، مصممة لترافق تفاصيلك اليومية بكل هدوء ورقي.',
  heroCtaText: 'تسوق المجموعة',
  heroImage: HERO_IMAGE,
  aboutStoryTitle: 'فلسفة BOSHRakom',
  aboutStoryBody:
    'في BOSHRakom (بُشْرَاكُم) نؤمن بأن الفخامة الحقيقية تكمن في البساطة والوضوح. نختار كل عطر ومستحضر تجميل بعناية فائقة لنمنحك تجربة تسوق سودانية مريحة وسريعة، بدءاً من تصفح المنتج وحتى تأكيد طلبك عبر واتساب.',
  phone: STORE_CONFIG.whatsappOrdersNumber,
  whatsapp: STORE_CONFIG.whatsappOrdersNumber,
  email: STORE_CONFIG.email,
  address: STORE_CONFIG.address,
  workingHours: STORE_CONFIG.workingHours,
  currency: STORE_CONFIG.currency,
  shippingNote: 'رسوم ومدة التوصيل تُحدد حسب المنطقة عند التأكيد عبر واتساب.',
  featuredBrands: ['BOSHRakom Privé', 'Maison Lumière', 'Aurelia Botanicals', 'Velours Paris'],
};

export const initialFaqs: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'كيف يمكنني إتمام طلب من المتجر؟',
    answer:
      'أضف المنتجات التي ترغب بها إلى سلة التسوق، ثم انتقل إلى صفحة إتمام الطلب وأدخل بياناتك وطريقة الدفع (عند الاستلام أو تحويل بنكك)، واضغط على زر إرسال الطلب عبر واتساب. تذكّر أن الطلب لا يصل إلا بعد إرسال الرسالة.',
  },
  {
    id: 'faq-2',
    question: 'ما هي طرق الدفع المتاحة؟',
    answer: 'يتوفر الدفع عند الاستلام أو التحويل عبر تطبيق بنكك عند تأكيد الطلب عبر واتساب.',
  },
  {
    id: 'faq-3',
    question: 'كيف تُحدد رسوم ومدة التوصيل؟',
    answer:
      'تُحدد رسوم ومدة التوصيل حسب الولاية والمنطقة عند رد المتجر وتأكيد طلبك عبر واتساب.',
  },
  {
    id: 'faq-4',
    question: 'هل يمكنني فحص المنتج عند الاستلام؟',
    answer:
      'نعم، يُفحص المنتج عند الاستلام، ويُرجى الإبلاغ عن أي عيب أو ملاحظة خلال 24 ساعة.',
  },
  {
    id: 'faq-5',
    question: 'هل تُحفظ المنتجات المفضلة وسلة التسوق؟',
    answer:
      'نعم، تُحفظ المفضلة وسلة التسوق تلقائياً في متصفحك لتجدها عند العودة دون الحاجة لتسجيل حساب.',
  },
];
