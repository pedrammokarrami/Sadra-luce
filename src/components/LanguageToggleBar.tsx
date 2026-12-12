import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function LanguageToggleBar() {
  const { language, t, toggleLanguage } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={`${t.common.languageLabel}: ${t.common.switchToLanguage}`}
      data-testid="language-toggle-btn"
      className="fixed bottom-5 start-5 z-30 hidden md:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#F7F4EE]/95 text-[#1E2022] border border-[#1E2022]/15 hover:border-[#0F2C3F] hover:text-[#0F2C3F] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
    >
      <Globe className="w-3.5 h-3.5 text-[#4D6E68]" />
      <span>{language === 'en' ? 'فارسی' : 'English'}</span>
    </button>
  );
}
