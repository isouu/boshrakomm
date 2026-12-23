interface BrandLogoProps {
  brandName?: string;
  size?: 'sm' | 'md' | 'lg';
  align?: 'start' | 'center';
  showMark?: boolean;
  tone?: 'dark' | 'light';
}

export function BrandLogo({ size = 'md', align = 'center', tone = 'dark' }: BrandLogoProps) {
  const arabicSize =
    size === 'lg'
      ? 'text-[30px] sm:text-[38px]'
      : size === 'sm'
        ? 'text-[20px] sm:text-[23px]'
        : 'text-[22px] sm:text-[28px]';

  const latinSize =
    size === 'lg'
      ? 'text-[12px] sm:text-[14px]'
      : size === 'sm'
        ? 'text-[9px] sm:text-[10px]'
        : 'text-[10px] sm:text-[11.5px]';

  const alignment = align === 'start' ? 'items-start' : 'items-center';
  const arabicColor = tone === 'light' ? 'text-white' : 'text-[#29182B]';
  const latinColor = tone === 'light' ? 'text-[#E0C58A]' : 'text-[#C5A059]';

  return (
    <span className={`inline-flex flex-col ${alignment} leading-none whitespace-nowrap shrink-0`}>
      <span
        lang="ar"
        className={`font-calligraphy ${arabicSize} font-bold leading-[1.08] ${arabicColor}`}
      >
        بُشْرَاكُمْ
      </span>
      <span
        dir="ltr"
        className={`font-display ${latinSize} mt-1 font-semibold uppercase tracking-[0.22em] ${latinColor}`}
      >
        BOSHRAKOM
      </span>
    </span>
  );
}
