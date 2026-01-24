'use client';

import { PassType } from '@/types';
import { getPassStyle, getPassLabel } from '@/lib/passTypes';
import { Ticket, Mountain, Sparkles } from 'lucide-react';

interface PassBadgeProps {
  passType: PassType;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export default function PassBadge({
  passType,
  size = 'md',
  showIcon = true,
  className = '',
}: PassBadgeProps) {
  const style = getPassStyle(passType);
  const label = getPassLabel(passType);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  const PassIcon = passType === 'epic' ? Sparkles : passType === 'ikon' ? Ticket : Mountain;

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded-full ${style.bg} ${style.text} border ${style.border} ${sizeClasses[size]} ${className}`}
    >
      {showIcon && <PassIcon className={iconSizes[size]} />}
      {label}
    </span>
  );
}
