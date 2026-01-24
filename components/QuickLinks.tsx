'use client';

import {
  UtensilsCrossed,
  Coffee,
  ShoppingCart,
  Waves,
  Beer,
  ShoppingBag,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { QuickLink, ResortTown } from '@/types';

interface QuickLinksProps {
  towns: ResortTown[];
}

function getQuickLinkIcon(icon: QuickLink['icon']) {
  switch (icon) {
    case 'restaurant':
      return UtensilsCrossed;
    case 'coffee':
      return Coffee;
    case 'grocery':
      return ShoppingCart;
    case 'hotspring':
      return Waves;
    case 'bar':
      return Beer;
    case 'shopping':
      return ShoppingBag;
    default:
      return MapPin;
  }
}

function getQuickLinkColor(icon: QuickLink['icon']): string {
  switch (icon) {
    case 'restaurant':
      return 'text-orange-600 bg-orange-50 hover:bg-orange-100';
    case 'coffee':
      return 'text-amber-700 bg-amber-50 hover:bg-amber-100';
    case 'grocery':
      return 'text-green-600 bg-green-50 hover:bg-green-100';
    case 'hotspring':
      return 'text-cyan-600 bg-cyan-50 hover:bg-cyan-100';
    case 'bar':
      return 'text-purple-600 bg-purple-50 hover:bg-purple-100';
    case 'shopping':
      return 'text-pink-600 bg-pink-50 hover:bg-pink-100';
    default:
      return 'text-gray-600 bg-gray-50 hover:bg-gray-100';
  }
}

export default function QuickLinks({ towns }: QuickLinksProps) {
  // Collect all unique quick links, prioritizing hot springs
  const allLinks: { link: QuickLink; town: string }[] = [];
  const seenLabels = new Set<string>();

  // First pass: add hot springs (they're special attractions)
  for (const town of towns) {
    for (const link of town.quickLinks) {
      if (link.icon === 'hotspring' && !seenLabels.has(link.label)) {
        allLinks.push({ link, town: town.name });
        seenLabels.add(link.label);
      }
    }
  }

  // Second pass: add other links, avoiding duplicates
  for (const town of towns) {
    for (const link of town.quickLinks) {
      if (link.icon !== 'hotspring' && !seenLabels.has(link.label)) {
        allLinks.push({ link, town: town.name });
        seenLabels.add(link.label);
      }
    }
  }

  if (allLinks.length === 0) {
    return null;
  }

  // Group by type for better organization
  const hotSprings = allLinks.filter(({ link }) => link.icon === 'hotspring');
  const restaurants = allLinks.filter(({ link }) => link.icon === 'restaurant');
  const other = allLinks.filter(({ link }) =>
    link.icon !== 'hotspring' && link.icon !== 'restaurant'
  );

  const organizedLinks = [...hotSprings, ...restaurants, ...other].slice(0, 8);

  return (
    <div className="grid grid-cols-2 gap-2">
      {organizedLinks.map(({ link, town }, index) => {
        const Icon = getQuickLinkIcon(link.icon);
        const colorClasses = getQuickLinkColor(link.icon);

        return (
          <a
            key={`${link.label}-${index}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 p-3 rounded-lg transition-colors ${colorClasses}`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm font-medium truncate">{link.label}</span>
            <ExternalLink className="w-3 h-3 ml-auto flex-shrink-0 opacity-50" />
          </a>
        );
      })}
    </div>
  );
}
