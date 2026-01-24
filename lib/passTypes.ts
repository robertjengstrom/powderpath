import { PassType, PassTier } from '@/types';

export interface PassBadgeStyle {
  bg: string;
  text: string;
  border: string;
  gradient: string;
  icon: string;
}

export const passStyles: Record<PassType, PassBadgeStyle> = {
  epic: {
    bg: 'bg-purple-100',
    text: 'text-purple-700',
    border: 'border-purple-200',
    gradient: 'from-purple-500 to-purple-700',
    icon: 'text-purple-500',
  },
  ikon: {
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    border: 'border-orange-200',
    gradient: 'from-orange-500 to-orange-700',
    icon: 'text-orange-500',
  },
  independent: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    gradient: 'from-emerald-500 to-emerald-700',
    icon: 'text-emerald-500',
  },
};

export function getPassStyle(passType: PassType): PassBadgeStyle {
  return passStyles[passType];
}

export function getPassLabel(passType: PassType): string {
  const labels: Record<PassType, string> = {
    epic: 'Epic',
    ikon: 'Ikon',
    independent: 'Independent',
  };
  return labels[passType];
}

export function getPassTierLabel(tier: PassTier): string {
  return tier;
}

export function getPassDescription(passType: PassType): string {
  const descriptions: Record<PassType, string> = {
    epic: 'Access with Epic Pass, Epic Local, or Epic Day',
    ikon: 'Access with Ikon Pass, Ikon Base, or Ikon Session',
    independent: 'Not affiliated with major passes - buy direct',
  };
  return descriptions[passType];
}

export const regionLabels: Record<string, string> = {
  'I-70 Corridor': 'I-70 Corridor',
  'Front Range': 'Front Range',
  'Southwest': 'Southwest',
  'Central': 'Central',
  'North': 'North',
};

export const regionOrder = [
  'I-70 Corridor',
  'Front Range',
  'Central',
  'North',
  'Southwest',
];

export function getResortsByPass(
  resorts: { passType: PassType }[],
  passType: PassType
): typeof resorts {
  return resorts.filter(r => r.passType === passType);
}

export function getResortsByRegion(
  resorts: { region: string }[],
  region: string
): typeof resorts {
  return resorts.filter(r => r.region === region);
}
