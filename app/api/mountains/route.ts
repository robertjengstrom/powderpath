import { NextResponse } from 'next/server';
import { extendedResorts } from '@/lib/resorts';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // Filter parameters
  const passType = searchParams.get('passType');
  const region = searchParams.get('region');
  const search = searchParams.get('search');

  let resorts = [...extendedResorts];

  // Apply filters
  if (passType) {
    const passes = passType.split(',');
    resorts = resorts.filter(r => passes.includes(r.passType));
  }

  if (region) {
    const regions = region.split(',');
    resorts = resorts.filter(r => regions.includes(r.region));
  }

  if (search) {
    const query = search.toLowerCase();
    resorts = resorts.filter(
      r =>
        r.name.toLowerCase().includes(query) ||
        r.nickname?.toLowerCase().includes(query) ||
        r.region.toLowerCase().includes(query)
    );
  }

  // Return resort data
  return NextResponse.json({
    count: resorts.length,
    resorts: resorts.map(r => ({
      slug: r.slug,
      name: r.name,
      nickname: r.nickname,
      region: r.region,
      passType: r.passType,
      passTier: r.passTier,
      elevation: r.elevation,
      location: r.location,
      averageSnowfall: r.averageSnowfall,
      acres: r.acres,
      runs: r.runs,
      lifts: r.lifts,
      vertical: r.vertical,
      terrain: r.terrain,
      knownFor: r.knownFor,
      bestFor: r.bestFor,
    })),
  });
}
