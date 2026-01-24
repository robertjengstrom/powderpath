import { ResortTown } from '@/types';

// Map of resort slugs to their nearby towns with local info
export const resortTowns: Record<string, ResortTown[]> = {
  'arapahoe-basin': [
    {
      name: 'Dillon',
      slug: 'dillon',
      location: { lat: 39.6311, lng: -106.0436 },
      tourismUrl: 'https://www.townofdillon.com',
      quickLinks: [
        { label: 'Restaurants in Dillon', url: 'https://www.google.com/maps/search/restaurants+in+dillon+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+shops+dillon+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+dillon+co', icon: 'grocery' },
      ],
    },
    {
      name: 'Silverthorne',
      slug: 'silverthorne',
      location: { lat: 39.6347, lng: -106.0739 },
      tourismUrl: 'https://www.silverthorne.org',
      quickLinks: [
        { label: 'Silverthorne Outlets', url: 'https://www.outletsatsilverthorne.com', icon: 'shopping' },
        { label: 'Bars & breweries', url: 'https://www.google.com/maps/search/breweries+silverthorne+co', icon: 'bar' },
      ],
    },
  ],
  'aspen-snowmass': [
    {
      name: 'Aspen',
      slug: 'aspen',
      location: { lat: 39.1911, lng: -106.8175 },
      tourismUrl: 'https://www.aspenchamber.org',
      quickLinks: [
        { label: 'Restaurants in Aspen', url: 'https://www.google.com/maps/search/restaurants+aspen+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+shops+aspen+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+aspen+co', icon: 'grocery' },
        { label: 'Bars & nightlife', url: 'https://www.google.com/maps/search/bars+aspen+co', icon: 'bar' },
      ],
    },
  ],
  'beaver-creek': [
    {
      name: 'Avon',
      slug: 'avon',
      location: { lat: 39.6314, lng: -106.5222 },
      tourismUrl: 'https://www.avon.org',
      quickLinks: [
        { label: 'Restaurants in Avon', url: 'https://www.google.com/maps/search/restaurants+avon+co', icon: 'restaurant' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+avon+co', icon: 'grocery' },
      ],
    },
    {
      name: 'Vail',
      slug: 'vail',
      location: { lat: 39.6403, lng: -106.3742 },
      tourismUrl: 'https://www.vail.com',
      quickLinks: [
        { label: 'Restaurants in Vail', url: 'https://www.google.com/maps/search/restaurants+vail+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+vail+co', icon: 'coffee' },
      ],
    },
  ],
  'breckenridge': [
    {
      name: 'Breckenridge',
      slug: 'breckenridge',
      location: { lat: 39.4817, lng: -106.0384 },
      tourismUrl: 'https://www.gobreck.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+breckenridge+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+breckenridge+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+breckenridge+co', icon: 'grocery' },
        { label: 'Bars & breweries', url: 'https://www.google.com/maps/search/breweries+breckenridge+co', icon: 'bar' },
      ],
    },
  ],
  'copper-mountain': [
    {
      name: 'Frisco',
      slug: 'frisco',
      location: { lat: 39.5744, lng: -106.0975 },
      tourismUrl: 'https://www.townoffrisco.com',
      quickLinks: [
        { label: 'Restaurants in Frisco', url: 'https://www.google.com/maps/search/restaurants+frisco+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+frisco+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+frisco+co', icon: 'grocery' },
        { label: 'Bars & breweries', url: 'https://www.google.com/maps/search/breweries+frisco+co', icon: 'bar' },
      ],
    },
  ],
  'crested-butte': [
    {
      name: 'Crested Butte',
      slug: 'crested-butte',
      location: { lat: 38.8697, lng: -106.9878 },
      tourismUrl: 'https://www.visitcrestedbutte.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+crested+butte+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+crested+butte+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+crested+butte+co', icon: 'grocery' },
      ],
    },
  ],
  'eldora': [
    {
      name: 'Nederland',
      slug: 'nederland',
      location: { lat: 39.9614, lng: -105.5108 },
      tourismUrl: 'https://www.nederlandco.org',
      quickLinks: [
        { label: 'Restaurants in Nederland', url: 'https://www.google.com/maps/search/restaurants+nederland+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+nederland+co', icon: 'coffee' },
      ],
    },
    {
      name: 'Boulder',
      slug: 'boulder',
      location: { lat: 40.0150, lng: -105.2705 },
      tourismUrl: 'https://www.bouldercoloradousa.com',
      quickLinks: [
        { label: 'Restaurants in Boulder', url: 'https://www.google.com/maps/search/restaurants+boulder+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+boulder+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+boulder+co', icon: 'grocery' },
      ],
    },
  ],
  'keystone': [
    {
      name: 'Keystone',
      slug: 'keystone',
      location: { lat: 39.6069, lng: -105.9497 },
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+keystone+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+keystone+co', icon: 'coffee' },
      ],
    },
    {
      name: 'Dillon',
      slug: 'dillon',
      location: { lat: 39.6311, lng: -106.0436 },
      tourismUrl: 'https://www.townofdillon.com',
      quickLinks: [
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+dillon+co', icon: 'grocery' },
        { label: 'Bars & breweries', url: 'https://www.google.com/maps/search/breweries+dillon+co', icon: 'bar' },
      ],
    },
  ],
  'loveland': [
    {
      name: 'Georgetown',
      slug: 'georgetown',
      location: { lat: 39.7061, lng: -105.6975 },
      tourismUrl: 'https://www.georgetown-colorado.org',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+georgetown+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+georgetown+co', icon: 'coffee' },
      ],
    },
    {
      name: 'Silver Plume',
      slug: 'silver-plume',
      location: { lat: 39.6928, lng: -105.7281 },
      quickLinks: [],
    },
  ],
  'monarch-mountain': [
    {
      name: 'Salida',
      slug: 'salida',
      location: { lat: 38.5347, lng: -105.9989 },
      tourismUrl: 'https://www.salidachamber.org',
      quickLinks: [
        { label: 'Restaurants in Salida', url: 'https://www.google.com/maps/search/restaurants+salida+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+salida+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+salida+co', icon: 'grocery' },
        { label: 'Mount Princeton Hot Springs', url: 'https://www.mtprinceton.com', icon: 'hotspring' },
        { label: 'Cottonwood Hot Springs', url: 'https://www.cottonwood-hot-springs.com', icon: 'hotspring' },
      ],
    },
    {
      name: 'Poncha Springs',
      slug: 'poncha-springs',
      location: { lat: 38.5122, lng: -106.0775 },
      quickLinks: [
        { label: 'Salida Hot Springs Aquatic Center', url: 'https://www.salidapool.com', icon: 'hotspring' },
      ],
    },
  ],
  'purgatory': [
    {
      name: 'Durango',
      slug: 'durango',
      location: { lat: 37.2753, lng: -107.8801 },
      tourismUrl: 'https://www.durango.org',
      quickLinks: [
        { label: 'Restaurants in Durango', url: 'https://www.google.com/maps/search/restaurants+durango+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+durango+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+durango+co', icon: 'grocery' },
        { label: 'Bars & breweries', url: 'https://www.google.com/maps/search/breweries+durango+co', icon: 'bar' },
        { label: 'Trimble Hot Springs', url: 'https://www.trimblehotsprings.com', icon: 'hotspring' },
      ],
    },
  ],
  'ski-cooper': [
    {
      name: 'Leadville',
      slug: 'leadville',
      location: { lat: 39.2508, lng: -106.2925 },
      tourismUrl: 'https://www.leadville.com',
      quickLinks: [
        { label: 'Restaurants in Leadville', url: 'https://www.google.com/maps/search/restaurants+leadville+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+leadville+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+leadville+co', icon: 'grocery' },
      ],
    },
  ],
  'steamboat': [
    {
      name: 'Steamboat Springs',
      slug: 'steamboat-springs',
      location: { lat: 40.4850, lng: -106.8317 },
      tourismUrl: 'https://www.steamboatchamber.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+steamboat+springs+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+steamboat+springs+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+steamboat+springs+co', icon: 'grocery' },
        { label: 'Bars & breweries', url: 'https://www.google.com/maps/search/breweries+steamboat+springs+co', icon: 'bar' },
        { label: 'Old Town Hot Springs', url: 'https://www.oldtownhotsprings.org', icon: 'hotspring' },
        { label: 'Strawberry Park Hot Springs', url: 'https://www.strawberryhotsprings.com', icon: 'hotspring' },
      ],
    },
  ],
  'telluride': [
    {
      name: 'Telluride',
      slug: 'telluride',
      location: { lat: 37.9375, lng: -107.8123 },
      tourismUrl: 'https://www.visittelluride.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+telluride+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+telluride+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+telluride+co', icon: 'grocery' },
        { label: 'Bars & nightlife', url: 'https://www.google.com/maps/search/bars+telluride+co', icon: 'bar' },
      ],
    },
  ],
  'vail': [
    {
      name: 'Vail',
      slug: 'vail',
      location: { lat: 39.6403, lng: -106.3742 },
      tourismUrl: 'https://www.vail.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+vail+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+vail+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+vail+co', icon: 'grocery' },
        { label: 'Bars & nightlife', url: 'https://www.google.com/maps/search/bars+vail+co', icon: 'bar' },
      ],
    },
  ],
  'winter-park': [
    {
      name: 'Winter Park',
      slug: 'winter-park',
      location: { lat: 39.8841, lng: -105.7625 },
      tourismUrl: 'https://www.playwinterpark.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+winter+park+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+winter+park+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+winter+park+co', icon: 'grocery' },
      ],
    },
    {
      name: 'Fraser',
      slug: 'fraser',
      location: { lat: 39.9447, lng: -105.8172 },
      quickLinks: [
        { label: 'Hot Sulphur Springs', url: 'https://www.hotsulphursprings.com', icon: 'hotspring' },
      ],
    },
  ],
  'wolf-creek': [
    {
      name: 'Pagosa Springs',
      slug: 'pagosa-springs',
      location: { lat: 37.2694, lng: -107.0097 },
      tourismUrl: 'https://www.visitpagosasprings.com',
      quickLinks: [
        { label: 'Restaurants', url: 'https://www.google.com/maps/search/restaurants+pagosa+springs+co', icon: 'restaurant' },
        { label: 'Coffee shops', url: 'https://www.google.com/maps/search/coffee+pagosa+springs+co', icon: 'coffee' },
        { label: 'Grocery stores', url: 'https://www.google.com/maps/search/grocery+stores+pagosa+springs+co', icon: 'grocery' },
        { label: 'The Springs Resort', url: 'https://www.pagosahotsprings.com', icon: 'hotspring' },
        { label: 'Overlook Hot Springs', url: 'https://www.overlookhotsprings.com', icon: 'hotspring' },
      ],
    },
  ],
};

export function getTownsForResort(resortSlug: string): ResortTown[] {
  return resortTowns[resortSlug] || [];
}

export function getPrimaryTown(resortSlug: string): ResortTown | null {
  const towns = resortTowns[resortSlug];
  return towns && towns.length > 0 ? towns[0] : null;
}

export function getAllQuickLinks(resortSlug: string): { town: string; links: ResortTown['quickLinks'] }[] {
  const towns = resortTowns[resortSlug] || [];
  return towns
    .filter(town => town.quickLinks.length > 0)
    .map(town => ({
      town: town.name,
      links: town.quickLinks,
    }));
}
