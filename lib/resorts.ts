import { Resort } from '@/types';

export const resorts: Resort[] = [
  {
    name: 'Arapahoe Basin',
    slug: 'arapahoe-basin',
    location: { lat: 39.6426, lng: -105.8719 },
    address: '28194 US-6, Dillon, CO 80435',
    elevation: { base: 10780, summit: 13050 },
    website: 'https://www.arapahoebasin.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Aspen Snowmass',
    slug: 'aspen-snowmass',
    location: { lat: 39.2084, lng: -106.9490 },
    address: '38 Village Square, Snowmass Village, CO 81615',
    elevation: { base: 8104, summit: 12510 },
    website: 'https://www.aspensnowmass.com',
    region: 'Central',
  },
  {
    name: 'Beaver Creek',
    slug: 'beaver-creek',
    location: { lat: 39.6042, lng: -106.5165 },
    address: '210 Beaver Creek Plaza, Beaver Creek, CO 81620',
    elevation: { base: 8100, summit: 11440 },
    website: 'https://www.beavercreek.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Breckenridge',
    slug: 'breckenridge',
    location: { lat: 39.4817, lng: -106.0384 },
    address: '1599 Ski Hill Rd, Breckenridge, CO 80424',
    elevation: { base: 9600, summit: 12998 },
    website: 'https://www.breckenridge.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Copper Mountain',
    slug: 'copper-mountain',
    location: { lat: 39.5022, lng: -106.1497 },
    address: '209 Ten Mile Circle, Frisco, CO 80443',
    elevation: { base: 9712, summit: 12313 },
    website: 'https://www.coppercolorado.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Crested Butte',
    slug: 'crested-butte',
    location: { lat: 38.8986, lng: -106.9650 },
    address: '12 Snowmass Rd, Crested Butte, CO 81225',
    elevation: { base: 9375, summit: 12162 },
    website: 'https://www.skicb.com',
    region: 'Southwest',
  },
  {
    name: 'Eldora',
    slug: 'eldora',
    location: { lat: 39.9372, lng: -105.5828 },
    address: '2861 Eldora Ski Rd, Nederland, CO 80466',
    elevation: { base: 9200, summit: 10800 },
    website: 'https://www.eldora.com',
    region: 'Front Range',
  },
  {
    name: 'Keystone',
    slug: 'keystone',
    location: { lat: 39.6069, lng: -105.9497 },
    address: '100 Dercum Square, Keystone, CO 80435',
    elevation: { base: 9280, summit: 12408 },
    website: 'https://www.keystoneresort.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Loveland',
    slug: 'loveland',
    location: { lat: 39.6800, lng: -105.8979 },
    address: 'I-70 Exit 216, Georgetown, CO 80444',
    elevation: { base: 10800, summit: 13010 },
    website: 'https://skiloveland.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Monarch Mountain',
    slug: 'monarch-mountain',
    location: { lat: 38.5125, lng: -106.3322 },
    address: '23715 US-50, Salida, CO 81201',
    elevation: { base: 10790, summit: 11952 },
    website: 'https://skimonarch.com',
    region: 'Central',
  },
  {
    name: 'Purgatory',
    slug: 'purgatory',
    location: { lat: 37.6303, lng: -107.8142 },
    address: '1 Skier Place, Durango, CO 81301',
    elevation: { base: 8793, summit: 10822 },
    website: 'https://www.purgatoryresort.com',
    region: 'Southwest',
  },
  {
    name: 'Ski Cooper',
    slug: 'ski-cooper',
    location: { lat: 39.3611, lng: -106.3036 },
    address: '232 County Rd 29, Leadville, CO 80461',
    elevation: { base: 10500, summit: 11700 },
    website: 'https://skicooper.com',
    region: 'Central',
  },
  {
    name: 'Steamboat',
    slug: 'steamboat',
    location: { lat: 40.4572, lng: -106.8045 },
    address: '2305 Mt Werner Cir, Steamboat Springs, CO 80487',
    elevation: { base: 6900, summit: 10568 },
    website: 'https://www.steamboat.com',
    region: 'North',
  },
  {
    name: 'Telluride',
    slug: 'telluride',
    location: { lat: 37.9375, lng: -107.8123 },
    address: '565 Mountain Village Blvd, Telluride, CO 81435',
    elevation: { base: 8725, summit: 13150 },
    website: 'https://www.tellurideskiresort.com',
    region: 'Southwest',
  },
  {
    name: 'Vail',
    slug: 'vail',
    location: { lat: 39.6403, lng: -106.3742 },
    address: '395 E Lionshead Cir, Vail, CO 81657',
    elevation: { base: 8120, summit: 11570 },
    website: 'https://www.vail.com',
    region: 'I-70 Corridor',
  },
  {
    name: 'Winter Park',
    slug: 'winter-park',
    location: { lat: 39.8841, lng: -105.7625 },
    address: '85 Parsenn Rd, Winter Park, CO 80482',
    elevation: { base: 9000, summit: 12060 },
    website: 'https://www.winterparkresort.com',
    region: 'Front Range',
  },
  {
    name: 'Wolf Creek',
    slug: 'wolf-creek',
    location: { lat: 37.4747, lng: -106.7939 },
    address: 'Highway 160, Pagosa Springs, CO 81147',
    elevation: { base: 10300, summit: 11904 },
    website: 'https://wolfcreekski.com',
    region: 'Southwest',
  },
];

export function getResortBySlug(slug: string): Resort | undefined {
  return resorts.find(r => r.slug === slug);
}

export function searchResorts(query: string): Resort[] {
  const lowerQuery = query.toLowerCase();
  return resorts.filter(r =>
    r.name.toLowerCase().includes(lowerQuery) ||
    r.region.toLowerCase().includes(lowerQuery)
  );
}
