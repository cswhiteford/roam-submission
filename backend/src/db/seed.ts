import 'dotenv/config';
import { db, initSchema } from './index.js';

const stays = [
  {
    title: 'Sunlit Loft in the Historic Quarter',
    description:
      'A bright, high-ceilinged loft tucked into a cobblestone alley in the old town. Wake up to church bells and fresh pastries from the bakery downstairs. Fully renovated with original exposed beams.',
    city: 'Lisbon',
    country: 'Portugal',
    price_per_night: 118,
    max_guests: 3,
    image_url: 'https://picsum.photos/seed/lisbon-loft/800/600',
    amenities: JSON.stringify(['Wifi', 'Kitchen', 'Washer', 'Air conditioning', 'Workspace']),
  },
  {
    title: 'Modern Studio Near the Canals',
    description:
      'Compact, thoughtfully designed studio five minutes on foot from the main canal ring. Great for solo travelers or couples who want to be near everything without paying downtown prices.',
    city: 'Amsterdam',
    country: 'Netherlands',
    price_per_night: 142,
    max_guests: 2,
    image_url: 'https://picsum.photos/seed/amsterdam-studio/800/600',
    amenities: JSON.stringify(['Wifi', 'Kitchenette', 'Bicycle rental', 'Heating']),
  },
  {
    title: 'Cliffside Villa with Private Pool',
    description:
      'Panoramic sea views from nearly every room. The infinity pool blends into the horizon at sunset. A short drive to the village, quiet and secluded otherwise.',
    city: 'Santorini',
    country: 'Greece',
    price_per_night: 410,
    max_guests: 6,
    image_url: 'https://picsum.photos/seed/santorini-villa/800/600',
    amenities: JSON.stringify(['Wifi', 'Private pool', 'Sea view', 'Kitchen', 'Parking', 'Air conditioning']),
  },
  {
    title: 'Cozy Cabin by the Lake',
    description:
      'A timber cabin on the quiet shore of a mountain lake. Canoe included. Great for a digital detox — cell signal is spotty, and that is the point.',
    city: 'Lake Bled',
    country: 'Slovenia',
    price_per_night: 96,
    max_guests: 4,
    image_url: 'https://picsum.photos/seed/bled-cabin/800/600',
    amenities: JSON.stringify(['Fireplace', 'Kayak/canoe', 'Kitchen', 'Parking']),
  },
  {
    title: 'Downtown High-Rise with Skyline Views',
    description:
      'Floor-to-ceiling windows on the 32nd floor. Building has a gym, rooftop terrace, and 24-hour doorman. Steps from the subway and the best ramen in the neighborhood.',
    city: 'Tokyo',
    country: 'Japan',
    price_per_night: 205,
    max_guests: 4,
    image_url: 'https://picsum.photos/seed/tokyo-highrise/800/600',
    amenities: JSON.stringify(['Wifi', 'Gym access', 'Doorman', 'Washer', 'City view']),
  },
  {
    title: 'Restored Farmhouse in Wine Country',
    description:
      'Stone farmhouse surrounded by vineyards, restored with a mix of rustic and modern touches. The owners run the vineyard next door and offer tastings on request.',
    city: 'Tuscany',
    country: 'Italy',
    price_per_night: 175,
    max_guests: 5,
    image_url: 'https://picsum.photos/seed/tuscany-farmhouse/800/600',
    amenities: JSON.stringify(['Wifi', 'Kitchen', 'Garden', 'Parking', 'Pet friendly']),
  },
  {
    title: 'Beachfront Bungalow',
    description:
      'Steps from the sand, this bungalow has an open-air living area and a hammock porch facing the water. Snorkeling gear provided. Fan-cooled, no AC — sea breeze does the job.',
    city: 'Bali',
    country: 'Indonesia',
    price_per_night: 68,
    max_guests: 2,
    image_url: 'https://picsum.photos/seed/bali-bungalow/800/600',
    amenities: JSON.stringify(['Wifi', 'Beach access', 'Snorkeling gear', 'Fan']),
  },
  {
    title: 'Brownstone Apartment in a Quiet Neighborhood',
    description:
      'Ground-floor unit in a classic brownstone with private garden access. Ten-minute walk to the subway. Well-stocked kitchen and a genuinely comfortable bed.',
    city: 'New York',
    country: 'United States',
    price_per_night: 189,
    max_guests: 3,
    image_url: 'https://picsum.photos/seed/nyc-brownstone/800/600',
    amenities: JSON.stringify(['Wifi', 'Kitchen', 'Garden', 'Washer', 'Workspace']),
  },
  {
    title: 'Trastevere Apartment Above a Trattoria',
    description:
      'A two-room flat in the middle of Rome\'s most walkable neighborhood, with the smell of fresh bread drifting up most mornings. Cobblestones outside, air conditioning inside.',
    city: 'Rome',
    country: 'Italy',
    price_per_night: 152,
    max_guests: 4,
    image_url: 'https://picsum.photos/seed/rome-apartment/800/600',
    amenities: JSON.stringify(['Wifi', 'Air conditioning', 'Kitchen', 'Elevator']),
  },
  {
    title: 'Desert Adobe with Star-Watching Deck',
    description:
      'A hand-built adobe house on the edge of town, with a rooftop deck made for watching the sky go from sunset orange to a genuinely dark, star-heavy night.',
    city: 'Taos',
    country: 'United States',
    price_per_night: 121,
    max_guests: 4,
    image_url: 'https://picsum.photos/seed/taos-adobe/800/600',
    amenities: JSON.stringify(['Wifi', 'Fireplace', 'Rooftop deck', 'Parking']),
  },
  {
    title: 'Container-Style Studio Above the Harbor',
    description:
      'A cleverly stacked micro-studio built from shipping containers, with a wall of windows facing the fishing boats. Small footprint, big view.',
    city: 'Reykjavik',
    country: 'Iceland',
    price_per_night: 134,
    max_guests: 2,
    image_url: 'https://picsum.photos/seed/reykjavik-studio/800/600',
    amenities: JSON.stringify(['Wifi', 'Heating', 'Harbor view', 'Kitchenette']),
  },
  {
    title: 'Riad with a Rooftop Plunge Pool',
    description:
      'A restored riad tucked behind an unmarked door in the medina, built around a tiled courtyard. The rooftop has a small plunge pool and a view over the rooftops to the mountains.',
    city: 'Marrakech',
    country: 'Morocco',
    price_per_night: 98,
    max_guests: 5,
    image_url: 'https://picsum.photos/seed/marrakech-riad/800/600',
    amenities: JSON.stringify(['Wifi', 'Rooftop pool', 'Breakfast included', 'Air conditioning']),
  },
  {
    title: 'Glass Cabin in the Pines',
    description:
      'Floor-to-ceiling glass on three sides, tucked into a pine forest twenty minutes from the ski lifts. Wood stove for the cold nights, hot tub on the deck.',
    city: 'Whistler',
    country: 'Canada',
    price_per_night: 245,
    max_guests: 6,
    image_url: 'https://picsum.photos/seed/whistler-cabin/800/600',
    amenities: JSON.stringify(['Wifi', 'Hot tub', 'Wood stove', 'Ski storage', 'Parking']),
  },
  {
    title: 'Terrace House Near the Night Markets',
    description:
      'A narrow shophouse-style terrace, fully air-conditioned, five minutes on foot from the night market stalls. Rooftop laundry area doubles as a decent sunset spot.',
    city: 'Chiang Mai',
    country: 'Thailand',
    price_per_night: 54,
    max_guests: 3,
    image_url: 'https://picsum.photos/seed/chiangmai-terrace/800/600',
    amenities: JSON.stringify(['Wifi', 'Air conditioning', 'Washer', 'Rooftop access']),
  },
  {
    title: 'Fjordside Cottage with a Rowboat',
    description:
      'A red timber cottage on the edge of a fjord, with a small rowboat included for exploring the coastline. Nearest neighbor is a twenty-minute walk away.',
    city: 'Bergen',
    country: 'Norway',
    price_per_night: 168,
    max_guests: 4,
    image_url: 'https://picsum.photos/seed/bergen-cottage/800/600',
    amenities: JSON.stringify(['Wifi', 'Rowboat included', 'Fireplace', 'Kitchen']),
  },
  {
    title: 'Colonial Courtyard House',
    description:
      'A restored colonial-era house built around a shaded central courtyard, in the heart of the old town. High ceilings, original tilework, a genuinely quiet interior despite the busy street outside.',
    city: 'Cartagena',
    country: 'Colombia',
    price_per_night: 87,
    max_guests: 4,
    image_url: 'https://picsum.photos/seed/cartagena-courtyard/800/600',
    amenities: JSON.stringify(['Wifi', 'Air conditioning', 'Courtyard', 'Kitchen']),
  },
];

const sampleReviews = [
  { rating: 5, comment: 'Exactly as pictured, host was incredibly responsive. Would book again without hesitation.' },
  { rating: 4, comment: 'Great location, a bit noisy at night from the street below, but that is city living.' },
  { rating: 5, comment: 'One of the best stays we have had. Small details like fresh coffee waiting for us made it special.' },
  { rating: 3, comment: 'Fine for the price. Wifi was slower than advertised and check-in took a while.' },
];

function seed() {
  initSchema();

  const staysCount = db.prepare('SELECT COUNT(*) as count FROM stays').get() as { count: number };
  if (staysCount.count > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  const insertStay = db.prepare(`
    INSERT INTO stays (title, description, city, country, price_per_night, max_guests, image_url, amenities)
    VALUES (@title, @description, @city, @country, @price_per_night, @max_guests, @image_url, @amenities)
  `);

  const insertReview = db.prepare(`
    INSERT INTO reviews (stay_id, author_name, rating, comment)
    VALUES (@stay_id, @author_name, @rating, @comment)
  `);

  const reviewerNames = ['Amara O.', 'Jonas K.', 'Priya S.', 'Tom H.', 'Elena R.'];

  const seedTx = db.transaction(() => {
    for (const stay of stays) {
      const result = insertStay.run(stay);
      const stayId = result.lastInsertRowid as number;

      // Give each stay 1-4 reviews with some variety
      const reviewCount = 1 + Math.floor(Math.random() * 4);
      for (let i = 0; i < reviewCount; i++) {
        const sample = sampleReviews[Math.floor(Math.random() * sampleReviews.length)];
        insertReview.run({
          stay_id: stayId,
          author_name: reviewerNames[Math.floor(Math.random() * reviewerNames.length)],
          rating: sample.rating,
          comment: sample.comment,
        });
      }
    }
  });

  seedTx();
  console.log(`Seeded ${stays.length} stays with reviews.`);
}

seed();
