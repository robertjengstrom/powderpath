'use client';

import { Calendar, MapPin, ExternalLink, Music, PartyPopper, ShoppingBag, Palette, UtensilsCrossed, Trophy, Users, Star } from 'lucide-react';
import { LocalEvent, EventType } from '@/types';
import { getEventTypeLabel, getEventTypeColor } from '@/lib/localEvents';

interface LocalEventsProps {
  events: LocalEvent[];
  townName: string;
  tourismUrl?: string;
}

function getEventIcon(type: EventType) {
  switch (type) {
    case 'music':
      return Music;
    case 'festival':
      return PartyPopper;
    case 'market':
      return ShoppingBag;
    case 'art':
      return Palette;
    case 'food':
      return UtensilsCrossed;
    case 'sports':
      return Trophy;
    case 'community':
      return Users;
    case 'holiday':
      return Star;
    default:
      return Calendar;
  }
}

function formatEventDate(dateStr: string, endDateStr?: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };

  if (endDateStr && endDateStr !== dateStr) {
    const endDate = new Date(endDateStr + 'T00:00:00');
    const startFormatted = date.toLocaleDateString('en-US', options);
    const endFormatted = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${startFormatted} - ${endFormatted}`;
  }

  return date.toLocaleDateString('en-US', options);
}

function EventCard({ event }: { event: LocalEvent }) {
  const Icon = getEventIcon(event.type);
  const colors = getEventTypeColor(event.type);

  return (
    <div className="bg-white rounded-lg border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${colors.bg} flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${colors.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-slate-800 text-sm leading-tight">
              {event.name}
            </h4>
            <span className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} flex-shrink-0`}>
              {getEventTypeLabel(event.type)}
            </span>
          </div>

          <div className="mt-2 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatEventDate(event.date, event.endDate)}</span>
              {event.time && <span className="text-gray-400">| {event.time}</span>}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <MapPin className="w-3.5 h-3.5" />
              <span>{event.location}</span>
            </div>
          </div>

          <p className="mt-2 text-xs text-gray-500 line-clamp-2">
            {event.description}
          </p>

          {event.url && (
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-powder-600 hover:text-powder-700"
            >
              More info
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LocalEvents({ events, townName, tourismUrl }: LocalEventsProps) {
  if (events.length === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-6 text-center">
        <PartyPopper className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 text-sm mb-3">
          No events found during your trip dates.
        </p>
        {tourismUrl && (
          <a
            href={tourismUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-powder-600 hover:text-powder-700"
          >
            Check {townName} tourism site
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.slice(0, 4).map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
      {events.length > 4 && (
        <p className="text-xs text-gray-500 text-center pt-2">
          +{events.length - 4} more events during your trip
        </p>
      )}
      {tourismUrl && (
        <div className="pt-2 text-center">
          <a
            href={tourismUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-powder-600 hover:text-powder-700"
          >
            View all events in {townName}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );
}
