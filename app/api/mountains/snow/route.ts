import { NextResponse } from 'next/server';
import { extendedResorts } from '@/lib/resorts';
import { getSnotelDataForResort } from '@/lib/snotel';
import { SnowConditions } from '@/types';

// Cache snow data for 15 minutes
let cachedData: Record<string, SnowConditions> | null = null;
let cacheTime: number = 0;
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

export async function GET() {
  // Return cached data if still valid
  if (cachedData && Date.now() - cacheTime < CACHE_DURATION) {
    return NextResponse.json(cachedData);
  }

  const snowData: Record<string, SnowConditions> = {};

  // Fetch snow data for all resorts in parallel
  const results = await Promise.allSettled(
    extendedResorts.map(async (resort) => {
      try {
        const data = await getSnotelDataForResort(resort.slug);
        if (data) {
          return {
            slug: resort.slug,
            conditions: {
              snowfall24h: data.snowfall24h,
              snowfall48h: data.snowfall48h,
              snowfall7d: data.snowfall7d,
              baseDepth: data.baseDepth,
              snowInForecast: 0, // Would need weather API
              lastUpdated: data.lastUpdated,
              dataSource: 'snotel' as const,
              stationName: data.stationName,
            },
          };
        }
        return null;
      } catch (error) {
        console.error(`Failed to fetch snow data for ${resort.slug}:`, error);
        return null;
      }
    })
  );

  // Process results
  results.forEach((result) => {
    if (result.status === 'fulfilled' && result.value) {
      snowData[result.value.slug] = result.value.conditions;
    }
  });

  // Update cache
  cachedData = snowData;
  cacheTime = Date.now();

  return NextResponse.json(snowData);
}
