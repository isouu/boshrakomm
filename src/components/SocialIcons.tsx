import type { ComponentType } from 'react';
import {
  FaFacebookF,
  FaInstagram,
  FaTelegram,
  FaTiktok,
  FaWhatsapp,
} from 'react-icons/fa6';
import { STORE_CONFIG, type SocialLink } from '../config/store';

const ICON_MAP: Record<SocialLink['id'], ComponentType<{ className?: string }>> = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  tiktok: FaTiktok,
  'whatsapp-channel': FaWhatsapp,
  telegram: FaTelegram,
};

interface SocialIconsProps {
  showLabels?: boolean;
  tone?: 'light' | 'dark';
}

export function SocialIcons({ showLabels = false, tone = 'light' }: SocialIconsProps) {
  if (showLabels) {
    return (
      <ul className="space-y-2.5">
        {STORE_CONFIG.socialLinks.map((link) => {
          const Icon = ICON_MAP[link.id];
          return (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="flex min-h-[44px] items-center gap-3.5 rounded-xl border border-[#EAEAEA] bg-white px-4 py-2.5 text-sm font-medium text-[#29182B] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A059] hover:bg-[#FFFFFF] hover:shadow-sm"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF] text-[#29182B]">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span>{link.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="flex flex-wrap items-center gap-2.5">
      {STORE_CONFIG.socialLinks.map((link) => {
        const Icon = ICON_MAP[link.id];
        return (
          <li key={link.id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              title={link.label}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                tone === 'dark'
                  ? 'border-white/20 bg-white/10 text-white hover:border-[#C5A059] hover:bg-[#C5A059] hover:text-[#29182B]'
                  : 'border-[#EAEAEA] bg-white text-[#29182B] hover:border-[#29182B] hover:bg-[#29182B] hover:text-[#E0C58A]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
