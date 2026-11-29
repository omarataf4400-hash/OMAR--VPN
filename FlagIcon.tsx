import { Globe } from 'lucide-react';
import { CountryCode } from '../types/vpn';

interface FlagIconProps {
  code: CountryCode;
  className?: string;
}

export function FlagIcon({ code, className = 'w-7 h-5' }: FlagIconProps) {
  const baseClass = `${className} rounded-[3px] shrink-0 border border-slate-900/10 dark:border-white/10 overflow-hidden`;

  switch (code) {
    case 'DE':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#111827" />
          <rect width="28" height="6.67" y="6.67" fill="#DC2626" />
          <rect width="28" height="6.67" y="13.33" fill="#FACC15" />
        </svg>
      );
    case 'NL':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#AE1C28" />
          <rect width="28" height="6.67" y="6.67" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="13.33" fill="#21468B" />
        </svg>
      );
    case 'CH':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#DC2626" />
          <rect x="12" y="4" width="4" height="12" fill="#FFFFFF" />
          <rect x="8" y="8" width="12" height="4" fill="#FFFFFF" />
        </svg>
      );
    case 'AE':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#00732F" />
          <rect width="28" height="6.67" y="6.67" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="13.33" fill="#111827" />
          <rect width="7" height="20" x="0" y="0" fill="#DC2626" />
        </svg>
      );
    case 'SA':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#006C35" />
          <rect x="7" y="13" width="14" height="1.5" rx="0.75" fill="#FFFFFF" />
          <path d="M8 8.5h12M10 6.5v3M14 6.5v3M18 6.5v3" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'QA':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#8D1B3D" />
          <polygon points="0,0 9,0 7.5,2 9,4 7.5,6 9,8 7.5,10 9,12 7.5,14 9,16 7.5,18 9,20 0,20" fill="#FFFFFF" />
        </svg>
      );
    case 'BH':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#CE1126" />
          <polygon points="0,0 8.5,0 6.5,2.5 8.5,5 6.5,7.5 8.5,10 6.5,12.5 8.5,15 6.5,17.5 8.5,20 0,20" fill="#FFFFFF" />
        </svg>
      );
    case 'OM':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="6.67" fill="#DB161B" />
          <rect width="28" height="6.67" y="13.33" fill="#008000" />
          <rect width="7.5" height="20" x="0" y="0" fill="#DB161B" />
        </svg>
      );
    case 'EG':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#CE1126" />
          <rect width="28" height="6.67" y="6.67" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="13.33" fill="#111827" />
          <circle cx="14" cy="10" r="1.8" fill="#C09300" />
        </svg>
      );
    case 'MA':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#C1272D" />
          <polygon points="14,5.5 15.2,9 18.8,9 15.9,11.1 17,14.5 14,12.4 11,14.5 12.1,11.1 9.2,9 12.8,9" fill="none" stroke="#006233" strokeWidth="1.2" />
        </svg>
      );
    case 'TR':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#E30A17" />
          <circle cx="11.5" cy="10" r="4.2" fill="#FFFFFF" />
          <circle cx="12.8" cy="10" r="3.4" fill="#E30A17" />
          <polygon points="17.5,8.2 18,9.6 19.4,9.6 18.3,10.4 18.7,11.8 17.5,11 16.3,11.8 16.7,10.4 15.6,9.6 17,9.6" fill="#FFFFFF" />
        </svg>
      );
    case 'GB':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#012169" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M14 0V20M0 10H28" stroke="#C8102E" strokeWidth="3" />
        </svg>
      );
    case 'SE':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#006AA7" />
          <rect x="8" y="0" width="4" height="20" fill="#FECC00" />
          <rect x="0" y="8" width="28" height="4" fill="#FECC00" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="9.33" height="20" x="0" fill="#002395" />
          <rect width="9.33" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#ED2939" />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="5" y="0" fill="#AA151B" />
          <rect width="28" height="10" y="5" fill="#F1BF00" />
          <rect width="28" height="5" y="15" fill="#AA151B" />
          <rect x="6.5" y="7.5" width="3" height="5" rx="0.5" fill="#AA151B" />
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="9.33" height="20" x="0" fill="#009246" />
          <rect width="9.33" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#CE2B37" />
        </svg>
      );
    case 'AT':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#ED2939" />
          <rect width="28" height="6.67" y="6.67" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="13.33" fill="#ED2939" />
        </svg>
      );
    case 'PL':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="10" y="0" fill="#FFFFFF" />
          <rect width="28" height="10" y="10" fill="#DC143C" />
        </svg>
      );
    case 'IE':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="9.33" height="20" x="0" fill="#169B62" />
          <rect width="9.33" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#FF883E" />
        </svg>
      );
    case 'US':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <rect width="28" height="2.8" y="0" fill="#B22234" />
          <rect width="28" height="2.8" y="5.6" fill="#B22234" />
          <rect width="28" height="2.8" y="11.2" fill="#B22234" />
          <rect width="28" height="3.2" y="16.8" fill="#B22234" />
          <rect width="12" height="11.2" x="0" y="0" fill="#3C3B6E" />
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="7" height="20" x="0" fill="#D80621" />
          <rect width="14" height="20" x="7" fill="#FFFFFF" />
          <rect width="7" height="20" x="21" fill="#D80621" />
          <path d="M14 5l1.2 3.2 2.8-.6-1.4 2.6 1.8 1.4-3 .4v2.5h-2.8V12l-3-.4 1.8-1.4-1.4-2.6 2.8.6z" fill="#D80621" />
        </svg>
      );
    case 'BR':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#009C3B" />
          <polygon points="14,2.5 25,10 14,17.5 3,10" fill="#FFDF00" />
          <circle cx="14" cy="10" r="3.6" fill="#002776" />
        </svg>
      );
    case 'SG':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="10" y="0" fill="#EF3340" />
          <rect width="28" height="10" y="10" fill="#FFFFFF" />
          <circle cx="7" cy="5" r="2.8" fill="#FFFFFF" />
          <circle cx="8" cy="5" r="2.4" fill="#EF3340" />
        </svg>
      );
    case 'JP':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="5" fill="#BC002D" />
        </svg>
      );
    case 'KR':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="4.5" fill="#CD2E3A" />
          <path d="M9.5 10a4.5 4.5 0 0 0 9 0a2.25 2.25 0 0 1-4.5 0a2.25 2.25 0 0 0-4.5 0z" fill="#0047A0" />
        </svg>
      );
    case 'HK':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#DE2910" />
          <circle cx="14" cy="10" r="3.6" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="1.4" fill="#DE2910" />
        </svg>
      );
    case 'IN':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#FF9933" />
          <rect width="28" height="6.67" y="6.67" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="13.33" fill="#138808" />
          <circle cx="14" cy="10" r="2.2" fill="none" stroke="#000080" strokeWidth="1" />
        </svg>
      );
    case 'AU':
      return (
        <svg viewBox="0 0 28 20" className={baseClass} aria-hidden="true">
          <rect width="28" height="20" fill="#00008B" />
          <rect width="12" height="9" fill="#012169" />
          <path d="M0 0L12 9M12 0L0 9" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M6 0V9M0 4.5H12" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M6 0V9M0 4.5H12" stroke="#C8102E" strokeWidth="1.2" />
          <circle cx="20" cy="6" r="1.1" fill="#FFFFFF" />
          <circle cx="23" cy="9" r="1" fill="#FFFFFF" />
          <circle cx="20" cy="14" r="1.2" fill="#FFFFFF" />
          <circle cx="7" cy="14.5" r="1.6" fill="#FFFFFF" />
        </svg>
      );
    case 'CUSTOM':
    default:
      return (
        <div
          className={`${className} rounded-[3px] shrink-0 border border-teal-700/30 bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center`}
          aria-hidden="true"
        >
          <Globe className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
        </div>
      );
  }
}
