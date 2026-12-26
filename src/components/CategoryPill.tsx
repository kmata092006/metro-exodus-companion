import {
  AlertTriangle,
  Archive,
  BookOpen,
  Compass,
  Crosshair,
  Layers,
  Mail,
  Music,
  Shield,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { ItemCategory } from '../types';

export type PillVariant = ItemCategory | 'dlc' | 'missable';

interface PillConfig {
  label: string;
  className: string;
  icon: LucideIcon;
}

const PILL_CONFIG: Record<PillVariant, PillConfig> = {
  diary: {
    label: 'Diary',
    className: 'category-pill category-pill--diary',
    icon: BookOpen,
  },
  postcard: {
    label: 'Postcard',
    className: 'category-pill category-pill--postcard',
    icon: Mail,
  },
  sheet_music: {
    label: 'Sheet Music',
    className: 'category-pill category-pill--sheet',
    icon: Music,
  },
  night_hunter_stash: {
    label: 'Night Hunter Stash',
    className: 'category-pill category-pill--stash',
    icon: Archive,
  },
  side_item: {
    label: 'Crew Item',
    className: 'category-pill category-pill--side',
    icon: Compass,
  },
  base_weapon: {
    label: 'Base Weapon',
    className: 'category-pill category-pill--base-weapon',
    icon: Crosshair,
  },
  weapon_upgrade: {
    label: 'Weapon Mod',
    className: 'category-pill category-pill--weapon',
    icon: Wrench,
  },
  suit_upgrade: {
    label: 'Suit Upgrade',
    className: 'category-pill category-pill--suit',
    icon: Shield,
  },
  dlc: {
    label: 'DLC',
    className: 'category-pill category-pill--dlc',
    icon: Layers,
  },
  missable: {
    label: 'Missable',
    className: 'category-pill category-pill--missable',
    icon: AlertTriangle,
  },
};

interface CategoryPillProps {
  variant: PillVariant;
  label?: string;
  showIcon?: boolean;
  className?: string;
}

export function CategoryPill({
  variant,
  label,
  showIcon = true,
  className = '',
}: CategoryPillProps) {
  const config = PILL_CONFIG[variant];
  const Icon = config.icon;

  return (
    <span className={`${config.className} ${className}`}>
      {showIcon && <Icon className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />}
      <span>{label ?? config.label}</span>
    </span>
  );
}
