import { NextRequest, NextResponse } from 'next/server';
import { getEventsForResort } from '@/lib/localEvents';
import { getTownsForResort } from '@/lib/resortTowns';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const resortSlug = searchParams.get('resort');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  if (!resortSlug || !startDate || !endDate) {
    return NextResponse.json(
      { error: 'Missing required parameters: resort, startDate, endDate' },
      { status: 400 }
    );
  }

  try {
    // Get towns for this resort
    const towns = getTownsForResort(resortSlug);
    const townSlugs = towns.map(t => t.slug);

    // Get events for all nearby towns
    const events = getEventsForResort(resortSlug, townSlugs, startDate, endDate);

    // Get town info for response
    const townInfo = towns.map(t => ({
      name: t.name,
      slug: t.slug,
      tourismUrl: t.tourismUrl,
    }));

    return NextResponse.json({
      events,
      towns: townInfo,
      dateRange: { startDate, endDate },
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events', events: [], towns: [] },
      { status: 500 }
    );
  }
}
