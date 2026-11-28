import React from 'react';
import { BookOpen, Eye, HelpCircle, Sparkles } from 'lucide-react';
import { EpistemicStatus } from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';

interface EpistemicIndicatorProps {
  status: EpistemicStatus;
  theme?: 'light' | 'dark';
}

const STYLE_CONFIG: Record<
  EpistemicStatus,
  {
    lightClass: string;
    darkClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  visually_observed: {
    lightClass: 'text-[#0F8C7D]',
    darkClass: 'text-[#20B8A6]',
    Icon: Eye,
  },
  standard_textbook: {
    lightClass: 'text-[#4B72D6]',
    darkClass: 'text-[#82A4F8]',
    Icon: BookOpen,
  },
  ai_estimate: {
    lightClass: 'text-amber-700',
    darkClass: 'text-amber-300',
    Icon: Sparkles,
  },
  cannot_determine: {
    lightClass: 'text-[#64748B]',
    darkClass: 'text-slate-400',
    Icon: HelpCircle,
  },
};

export const EpistemicIndicator: React.FC<EpistemicIndicatorProps> = ({
  status,
  theme = 'light',
}) => {
  const { t } = useTranslation();
  const cfg = STYLE_CONFIG[status] ?? STYLE_CONFIG.cannot_determine;
  const Icon = cfg.Icon;
  const label = t.epistemic[status] ?? t.epistemic.cannot_determine;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        theme === 'dark' ? cfg.darkClass : cfg.lightClass
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
};
