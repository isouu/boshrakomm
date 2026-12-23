import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react';
import { STORE_CONFIG, isValidWhatsAppNumber } from '../config/store';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { SocialIcons } from './SocialIcons';

export function Footer() {
  const { navigate, siteContent } = useStore();
  const hasValidWa = isValidWhatsAppNumber(siteContent.whatsapp);
  const brandTitle = siteContent.brandName || STORE_CONFIG.brandName;
  const whatsappLink = buildWhatsAppUrl(
    hasValidWa ? siteContent.whatsapp : '',
    `السلام عليكم متجر ${brandTitle}، أرغب في الاستفسار عن منتجاتكم.`
  );

  return (
    <footer className="mt-16 overflow-x-clip border-t border-[#C5A059]/35 bg-[#29182B] text-white sm:mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="min-w-0 space-y-4">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="transition-opacity duration-200 hover:opacity-85"
              aria-label="بُشْرَاكُمْ BOSHRAKOM"
            >
              <BrandLogo brandName={siteContent.brandName} size="lg" align="start" tone="light" />
            </button>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              متجر عطور ومستحضرات تجميل في السودان، بتجربة تسوق بسيطة وسريعة ومناسبة للهاتف.
            </p>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-11 items-center gap-2 rounded-lg border border-[#C5A059] bg-transparent px-4 text-sm font-semibold text-white transition-colors hover:bg-[#C5A059] hover:text-[#29182B]"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0 text-[#E0C58A] transition-colors group-hover:text-[#29182B]"
                strokeWidth={1.7}
              />
              <span>تواصل عبر واتساب</span>
            </a>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#E0C58A]">المتجر</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'products', filter: 'all' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  جميع المنتجات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'categories' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  التصنيفات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'wishlist' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  المفضلة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'cart' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  سلة التسوق
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'about' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  قصتنا (من نحن)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'faq' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  الأسئلة الشائعة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'terms' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  الشروط والأحكام
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'contact' })}
                  className="transition-colors hover:text-[#E0C58A]"
                >
                  تواصل معنا
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#E0C58A]">معلومات المتجر</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
                <span className="min-w-0">{siteContent.address || STORE_CONFIG.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
                <span className="min-w-0">{siteContent.workingHours || STORE_CONFIG.workingHours}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
                <a
                  href={`mailto:${siteContent.email || STORE_CONFIG.email}`}
                  dir="ltr"
                  className="min-w-0 break-all transition-colors hover:text-[#E0C58A]"
                >
                  {siteContent.email || STORE_CONFIG.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#E0C58A]">تابعنا على</h3>
            <div className="mt-4">
              <SocialIcons tone="dark" />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {brandTitle} ({STORE_CONFIG.arabicName}). جميع الحقوق محفوظة.
          </p>
          <p>
            العملة: {STORE_CONFIG.currencyName} ({siteContent.currency || STORE_CONFIG.currency}).
          </p>
        </div>
      </div>
    </footer>
  );
}
