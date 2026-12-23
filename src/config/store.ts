export interface SocialLink {
  id: 'facebook' | 'instagram' | 'tiktok' | 'whatsapp-channel' | 'telegram';
  label: string;
  url: string;
}

export const STORE_CONFIG = {
  brandName: 'BOSHRakom',
  arabicName: 'بُشْرَاكُمْ',
  currency: 'ج.س',
  currencyName: 'الجنيه السوداني',
  address: 'أمدرمان، الإسكان، الحارة 72',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('أمدرمان، الإسكان، الحارة 72، السودان'),
  workingHours: 'صباحاً من 7 إلى 10، ومساءً من 5 إلى 10',
  email: 'bshryth612@gmail.com',
  // رقم واتساب للطلبات (+213 782 29 60 65)
  whatsappOrdersNumber: '213782296065',
  socialLinks: [
    {
      id: 'facebook',
      label: 'فيسبوك',
      url: 'https://www.facebook.com/profile.php?id=61597410549556',
    },
    {
      id: 'instagram',
      label: 'إنستغرام',
      url: 'https://www.instagram.com/bosh_rakom',
    },
    {
      id: 'tiktok',
      label: 'تيك توك',
      url: 'https://www.tiktok.com/@._boshrakom',
    },
    {
      id: 'whatsapp-channel',
      label: 'قناة واتساب',
      url: 'https://whatsapp.com/channel/0029VbBZLyC42DcWMpnXCJ3E',
    },
    {
      id: 'telegram',
      label: 'تيليجرام',
      url: 'https://t.me/Boshrakomm',
    },
  ] as SocialLink[],
  terms: [
    'يُؤكَّد الطلب بعد رد المتجر عبر واتساب.',
    'رسوم ومدة التوصيل تُحدد حسب المنطقة عند التأكيد.',
    'يُفحص المنتج عند الاستلام، ويُبلَّغ عن أي عيب خلال 24 ساعة.',
    'بيانات الزبون تُستخدم لتنفيذ الطلب فقط.',
  ],
  sudanStates: [
    'الخرطوم',
    'الجزيرة',
    'البحر الأحمر',
    'نهر النيل',
    'الشمالية',
    'كسلا',
    'القضارف',
    'سنار',
    'النيل الأبيض',
    'النيل الأزرق',
    'شمال كردفان',
    'جنوب كردفان',
    'غرب كردفان',
    'شمال دارفور',
    'جنوب دارفور',
    'غرب دارفور',
    'وسط دارفور',
    'شرق دارفور',
  ],
} as const;

export function isValidWhatsAppNumber(raw: string): boolean {
  const digits = raw.replace(/[^\d]/g, '');
  return digits.length >= 10 && !/[xX]/.test(raw);
}
