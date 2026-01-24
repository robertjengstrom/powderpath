import { NextResponse } from 'next/server';
import { getExtendedResortBySlug, extendedResorts } from '@/lib/resorts';
import { getSnotelDataForResort } from '@/lib/snotel';

// Calculate distance between two coordinates in miles
function getDistanceMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const resort = getExtendedResortBySlug(slug);

  if (!resort) {
    return NextResponse.json(
      { error: 'Resort not found' },
      { status: 404 }
    );
  }

  // Fetch snow conditions
  let snowConditions = null;
  try {
    snowConditions = await getSnotelDataForResort(slug);
  } catch (error) {
    console.error(`Failed to fetch snow data for ${slug}:`, error);
  }

  // Find nearby resorts (within 50 miles)
  const nearbyResorts = extendedResorts
    .filter(r => r.slug !== slug)
    .map(r => ({
      ...r,
      distance: getDistanceMiles(
        resort.location.lat,
        resort.location.lng,
        r.location.lat,
        r.location.lng
      ),
    }))
    .filter(r => r.distance <= 50)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 4)
    .map(r => ({
      slug: r.slug,
      name: r.name,
      nickname: r.nickname,
      passType: r.passType,
      distance: Math.round(r.distance),
      vertical: r.vertical,
      averageSnowfall: r.averageSnowfall,
    }));

  return NextResponse.json({
    resort: {
      ...resort,
    },
    snowConditions,
    nearbyResorts,
  });
}
