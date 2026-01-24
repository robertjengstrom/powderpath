import { LocalEvent, EventType } from '@/types';

// Curated list of recurring and annual events in Colorado ski towns
export const localEvents: LocalEvent[] = [
  // Salida Events
  {
    id: 'salida-first-friday',
    name: 'First Friday Art Walk',
    date: '', // Dynamic - first Friday of each month
    time: '5:00 PM - 8:00 PM',
    location: 'Downtown Salida',
    town: 'salida',
    type: 'art',
    description: 'Monthly art walk featuring local galleries, live music, and street performers in historic downtown Salida.',
    url: 'https://www.salidacreates.com',
    recurring: 'monthly',
    recurringDay: 5, // First Friday
  },
  {
    id: 'salida-farmers-market',
    name: 'Salida Farmers Market',
    date: '', // Dynamic - Saturdays in season
    time: '8:00 AM - 1:00 PM',
    location: 'Alpine Park, Salida',
    town: 'salida',
    type: 'market',
    description: 'Local produce, crafts, and artisan goods from the Arkansas Valley.',
    url: 'https://www.salidafarmersmarket.com',
    recurring: 'weekly',
    recurringDay: 6, // Saturday
  },

  // Breckenridge Events
  {
    id: 'breck-first-friday',
    name: 'First Friday Art Walk',
    date: '',
    time: '5:00 PM - 8:00 PM',
    location: 'Main Street, Breckenridge',
    town: 'breckenridge',
    type: 'art',
    description: 'Explore galleries and meet artists along historic Main Street.',
    url: 'https://www.breckcreate.org',
    recurring: 'monthly',
    recurringDay: 5,
  },
  {
    id: 'breck-ullr-fest',
    name: 'Ullr Fest',
    date: '2026-01-08',
    endDate: '2026-01-11',
    location: 'Main Street, Breckenridge',
    town: 'breckenridge',
    type: 'festival',
    description: 'Annual celebration of the Norse god of snow featuring a parade, bonfire, and wild costumes.',
    url: 'https://www.gobreck.com/event/ullr-fest',
  },
  {
    id: 'breck-ice-rink',
    name: 'Ice Skating at Maggie Pond',
    date: '', // All winter
    time: '10:00 AM - 9:00 PM',
    location: 'Maggie Pond, Breckenridge',
    town: 'breckenridge',
    type: 'sports',
    description: 'Free outdoor ice skating in the heart of Breckenridge (skate rentals available).',
    url: 'https://www.gobreck.com',
  },

  // Frisco Events
  {
    id: 'frisco-first-friday',
    name: 'First Friday',
    date: '',
    time: '5:00 PM - 8:00 PM',
    location: 'Main Street, Frisco',
    town: 'frisco',
    type: 'community',
    description: 'Monthly community gathering with specials at local shops and restaurants.',
    recurring: 'monthly',
    recurringDay: 5,
  },
  {
    id: 'frisco-bbq-challenge',
    name: 'Frisco BBQ Challenge',
    date: '2026-06-12',
    endDate: '2026-06-14',
    location: 'Frisco Main Street',
    town: 'frisco',
    type: 'food',
    description: 'Colorado state BBQ championship with live music and family activities.',
    url: 'https://www.townoffrisco.com',
  },

  // Steamboat Springs Events
  {
    id: 'steamboat-winter-carnival',
    name: 'Steamboat Winter Carnival',
    date: '2026-02-04',
    endDate: '2026-02-08',
    location: 'Downtown Steamboat Springs',
    town: 'steamboat-springs',
    type: 'festival',
    description: 'Over 100 years of tradition with street events, night skiing, and the famous lighted man.',
    url: 'https://www.steamboatchamber.com/events/winter-carnival',
  },
  {
    id: 'steamboat-free-concert',
    name: 'Free Concert Series',
    date: '',
    time: '3:30 PM',
    location: 'Gondola Square, Steamboat',
    town: 'steamboat-springs',
    type: 'music',
    description: 'Free live music at the base of the gondola on weekends during ski season.',
    recurring: 'weekly',
    recurringDay: 6,
  },

  // Telluride Events
  {
    id: 'telluride-fire-festival',
    name: 'Fire Festival',
    date: '2026-12-31',
    time: '6:00 PM',
    location: 'Town Park, Telluride',
    town: 'telluride',
    type: 'festival',
    description: 'Annual New Year celebration with fire dancers, torchlight parade, and fireworks.',
    url: 'https://www.visittelluride.com',
  },
  {
    id: 'telluride-comedy-fest',
    name: 'Comedy Festival',
    date: '2026-02-27',
    endDate: '2026-03-01',
    location: 'Various venues, Telluride',
    town: 'telluride',
    type: 'festival',
    description: 'World-class stand-up and comedy shows throughout town.',
    url: 'https://www.telluridecomedyfestival.com',
  },

  // Aspen Events
  {
    id: 'aspen-xgames',
    name: 'Winter X Games',
    date: '2026-01-23',
    endDate: '2026-01-26',
    location: 'Buttermilk Mountain, Aspen',
    town: 'aspen',
    type: 'sports',
    description: 'World-class extreme sports competition featuring skiing and snowboarding events.',
    url: 'https://www.xgames.com',
  },
  {
    id: 'aspen-food-wine-classic',
    name: 'Food & Wine Classic',
    date: '2026-06-19',
    endDate: '2026-06-21',
    location: 'Downtown Aspen',
    town: 'aspen',
    type: 'food',
    description: 'Premier culinary event featuring celebrity chefs and wine tastings.',
    url: 'https://www.foodandwine.com/fwclassic',
  },

  // Vail Events
  {
    id: 'vail-snow-days',
    name: 'Snow Days',
    date: '2026-03-12',
    endDate: '2026-03-15',
    location: 'Vail Village',
    town: 'vail',
    type: 'festival',
    description: 'End-of-season celebration with concerts, competitions, and spring skiing.',
    url: 'https://www.vail.com',
  },

  // Durango Events
  {
    id: 'durango-snowdown',
    name: 'Snowdown Winter Festival',
    date: '2026-01-28',
    endDate: '2026-02-01',
    location: 'Downtown Durango',
    town: 'durango',
    type: 'festival',
    description: 'Annual winter celebration with parade, costume contests, and quirky events.',
    url: 'https://www.snowdown.org',
  },

  // Crested Butte Events
  {
    id: 'cb-al-johnsons',
    name: "Al Johnson's Memorial Race",
    date: '2026-03-21',
    location: 'Crested Butte Mountain',
    town: 'crested-butte',
    type: 'sports',
    description: 'Legendary telemark ski race from the summit to town.',
    url: 'https://www.skicb.com',
  },

  // Pagosa Springs Events
  {
    id: 'pagosa-winterfest',
    name: 'Pagosa WinterFest',
    date: '2026-01-17',
    endDate: '2026-01-18',
    location: 'Downtown Pagosa Springs',
    town: 'pagosa-springs',
    type: 'festival',
    description: 'Hot air balloon launch, dog sled demos, and winter activities.',
    url: 'https://www.visitpagosasprings.com',
  },

  // Winter Park Events
  {
    id: 'winterpark-springfest',
    name: 'Spring Splash',
    date: '2026-04-04',
    location: 'Winter Park Base Area',
    town: 'winter-park',
    type: 'festival',
    description: 'End-of-season pond skim and spring celebrations.',
    url: 'https://www.winterparkresort.com',
  },
];

// Helper to get the first Friday of a given month
function getFirstFridayOfMonth(year: number, month: number): Date {
  const date = new Date(year, month, 1);
  const dayOfWeek = date.getDay();
  const daysUntilFriday = (5 - dayOfWeek + 7) % 7;
  date.setDate(date.getDate() + daysUntilFriday);
  return date;
}

// Helper to get next occurrence of a weekday
function getNextWeekday(startDate: Date, targetDay: number): Date {
  const date = new Date(startDate);
  const currentDay = date.getDay();
  const daysUntilTarget = (targetDay - currentDay + 7) % 7;
  date.setDate(date.getDate() + (daysUntilTarget === 0 ? 0 : daysUntilTarget));
  return date;
}

// Expand recurring events into concrete dates
function expandRecurringEvent(event: LocalEvent, startDate: Date, endDate: Date): LocalEvent[] {
  const events: LocalEvent[] = [];

  if (event.recurring === 'monthly' && event.recurringDay === 5) {
    // First Friday
    let current = new Date(startDate);
    while (current <= endDate) {
      const firstFriday = getFirstFridayOfMonth(current.getFullYear(), current.getMonth());
      if (firstFriday >= startDate && firstFriday <= endDate) {
        events.push({
          ...event,
          id: `${event.id}-${firstFriday.toISOString().split('T')[0]}`,
          date: firstFriday.toISOString().split('T')[0],
        });
      }
      current.setMonth(current.getMonth() + 1);
    }
  } else if (event.recurring === 'weekly' && event.recurringDay !== undefined) {
    // Weekly on specific day
    let current = getNextWeekday(startDate, event.recurringDay);
    while (current <= endDate) {
      events.push({
        ...event,
        id: `${event.id}-${current.toISOString().split('T')[0]}`,
        date: current.toISOString().split('T')[0],
      });
      current.setDate(current.getDate() + 7);
    }
  }

  return events;
}

export function getEventsForTown(
  townSlug: string,
  startDate: string,
  endDate: string
): LocalEvent[] {
  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T23:59:59');

  const events: LocalEvent[] = [];

  for (const event of localEvents) {
    if (event.town !== townSlug) continue;

    if (event.recurring) {
      // Expand recurring events
      events.push(...expandRecurringEvent(event, start, end));
    } else if (event.date) {
      // Check if event falls within date range
      const eventStart = new Date(event.date + 'T00:00:00');
      const eventEnd = event.endDate
        ? new Date(event.endDate + 'T23:59:59')
        : eventStart;

      // Event overlaps with date range
      if (eventStart <= end && eventEnd >= start) {
        events.push(event);
      }
    }
  }

  // Sort by date
  return events.sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return dateA.getTime() - dateB.getTime();
  });
}

export function getEventsForResort(
  resortSlug: string,
  townSlugs: string[],
  startDate: string,
  endDate: string
): LocalEvent[] {
  const allEvents: LocalEvent[] = [];

  for (const townSlug of townSlugs) {
    allEvents.push(...getEventsForTown(townSlug, startDate, endDate));
  }

  // Sort by date and remove duplicates
  return allEvents
    .filter((event, index, self) =>
      index === self.findIndex(e => e.id === event.id)
    )
    .sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
}

export function getEventTypeLabel(type: EventType): string {
  const labels: Record<EventType, string> = {
    music: 'Music',
    festival: 'Festival',
    market: 'Market',
    art: 'Art',
    food: 'Food & Drink',
    sports: 'Sports',
    community: 'Community',
    holiday: 'Holiday',
  };
  return labels[type];
}

export function getEventTypeColor(type: EventType): { bg: string; text: string } {
  const colors: Record<EventType, { bg: string; text: string }> = {
    music: { bg: 'bg-purple-100', text: 'text-purple-700' },
    festival: { bg: 'bg-orange-100', text: 'text-orange-700' },
    market: { bg: 'bg-green-100', text: 'text-green-700' },
    art: { bg: 'bg-pink-100', text: 'text-pink-700' },
    food: { bg: 'bg-amber-100', text: 'text-amber-700' },
    sports: { bg: 'bg-blue-100', text: 'text-blue-700' },
    community: { bg: 'bg-teal-100', text: 'text-teal-700' },
    holiday: { bg: 'bg-red-100', text: 'text-red-700' },
  };
  return colors[type];
}
