// Single source of truth for Varna Stays content.
// Details marked "sample" are placeholders: confirm them before launch.

export const site = {
  name: 'Varna Stays',
  city: 'Hyderabad',
  email: 'hello@varnastays.com', // placeholder: replace with your real address
  phone: '+91 00000 00000', // placeholder: replace with your real number
  instagram: 'https://www.instagram.com/',
  // Your WhatsApp number: country code + number, digits only (e.g. 919876543210). Bookings and enquiries are sent here.
  whatsappNumber: '910000000000', // placeholder: replace with your real WhatsApp number
  get whatsapp() { return `https://wa.me/${this.whatsappNumber}`; },
  // Casa Momo plays its animations for everyone. Set to true to switch animations off
  // for visitors whose device asks for reduced motion (accessibility setting).
  respectReducedMotion: false,
};

export const stays = [
  {
    slug: 'courtyard-studio',
    name: 'Courtyard Studio',
    short: 'Courtyard N°1',
    type: 'Studio',
    size: 38,
    guests: 2,
    tag: 'Private Courtyard',
    blurb:
      'A green-walled studio that opens straight onto a quiet courtyard of mango and terracotta pots. Mornings start with filtered light, a cane armchair and chai at the bedside.',
    description:
      'Lime-plaster walls in deep sage, an arched window full of leaves and a low teak bed dressed in rust cotton. Courtyard Studio is our smallest and calmest: French doors open to a private paved garden, the kitchenette is tiled in terracotta, and the reading corner has a lamp exactly where you want it.',
    images: [
      ['Bedroom', 'courtyard-studio-1'],
      ['Courtyard Doors', 'courtyard-studio-2'],
      ['Bedside', 'courtyard-studio-3'],
      ['Kitchenette', 'courtyard-studio-4'],
      ['Bathroom', 'courtyard-studio-5'],
      ['Bedroom at Night', 'courtyard-studio-6'],
    ],
    features: [
      ['Apartment Size', '38 m²'],
      ['Maximum Guests', '2'],
      ['Bedrooms', '1'],
      ['Bed Sizes', '1 Queen-size Bed'],
      ['Bathrooms', '1 Rain Shower'],
      ['Outdoor', 'Private Courtyard Garden'],
      ['View', 'Garden View'],
      ['Kitchen', 'Kitchenette'],
      ['Fresh Linen', 'Yes'],
      ['Washing Machine', 'Shared'],
      ['Wi-Fi', 'Free'],
      ['Parking', 'Street Parking'],
    ],
    pin: [395, 330],
    geo: [17.4126, 78.4386],
    area: 'Banjara Hills',
  },
  {
    slug: 'palm-suite',
    name: 'The Palm Suite',
    short: 'Palm N°2',
    type: '1BHK',
    size: 55,
    guests: 3,
    tag: 'Balcony',
    blurb:
      'Velvet green sofa, an old wooden trunk for a table and a tall palm that catches the afternoon. A one-bedroom suite made for long, slow city stays.',
    description:
      'The Palm Suite is all soft textures: moss velvet, jute rugs, linen curtains that glow at five o’clock. The living room flows past a little brass-lit dining table into the bedroom, the kitchen is tiled in bottle green, and a balcony of potted bougainvillea looks out over the treetops.',
    images: [
      ['Living Room', 'palm-suite-1'],
      ['Balcony Doors', 'palm-suite-2'],
      ['Reading Corner', 'palm-suite-3'],
      ['Kitchen', 'palm-suite-4'],
      ['Bathroom', 'palm-suite-5'],
      ['Living Room at Dusk', 'palm-suite-6'],
    ],
    features: [
      ['Apartment Size', '55 m²'],
      ['Maximum Guests', '3'],
      ['Bedrooms', '1'],
      ['Bed Sizes', '1 King-size Bed + 1 Sofa Bed'],
      ['Bathrooms', '1 Rain Shower'],
      ['Outdoor', 'Balcony'],
      ['View', 'Treetop View'],
      ['Kitchen', 'Fully Equipped'],
      ['Fresh Linen', 'Yes'],
      ['Washing Machine', 'Yes'],
      ['Wi-Fi', 'Free'],
      ['Parking', 'Free Parking'],
    ],
    pin: [330, 300],
    geo: [17.4325, 78.4073],
    area: 'Jubilee Hills',
  },
  {
    slug: 'terrace-residence',
    name: 'Terrace Residence',
    short: 'Terrace N°3',
    type: '2BHK',
    size: 110,
    guests: 6,
    tag: 'Private Terrace',
    blurb:
      'A wooden jhoola in the living room, terracotta arches and a terrace that spills over with bougainvillea. Room for the whole family, and a table that seats six.',
    description:
      'Terrace Residence is the generous one. Terrazzo floors, a swing that everyone ends up on, a long teak dining table under a brass pendant, and sliding doors that open the whole living room onto a planted terrace. Two bedrooms, a full kitchen and evenings that stretch out under the sky.',
    images: [
      ['Living Room', 'terrace-residence-1'],
      ['Terrace Doors', 'terrace-residence-2'],
      ['Evening Chai', 'terrace-residence-3'],
      ['Kitchen', 'terrace-residence-4'],
      ['Bathroom', 'terrace-residence-5'],
      ['Living Room at Dusk', 'terrace-residence-6'],
    ],
    features: [
      ['Apartment Size', '110 m²'],
      ['Maximum Guests', '6'],
      ['Bedrooms', '2'],
      ['Bed Sizes', '2 King-size Beds + 1 Sofa Bed'],
      ['Bathrooms', '2 Rain Showers'],
      ['Outdoor', 'Private Terrace'],
      ['View', 'City & Garden View'],
      ['Kitchen', 'Fully Equipped'],
      ['Fresh Linen', 'Yes'],
      ['Washing Machine', 'Yes + Dryer'],
      ['Wi-Fi', 'Free'],
      ['Parking', 'Free Parking'],
    ],
    pin: [470, 240],
    geo: [17.4447, 78.4664],
    area: 'Begumpet',
  },
];

// Guest reviews. These are SAMPLE texts for the preview: each one shows a "Sample" tag on the site.
// Before launch, replace them with real reviews and set sample: false (add source: 'Airbnb' / 'Google' / 'Booking.com').
export const reviews = [
  { sample: true, rating: 5, name: 'Ananya', stay: 'The Palm Suite', text: 'The most aesthetic 1BHK we have stayed in anywhere in Hyderabad. Warm lamps, that green velvet sofa, chai things in the kitchen. It genuinely felt like someone’s beautiful home.' },
  { sample: true, rating: 5, name: 'Rahul', stay: 'Courtyard Studio', text: 'Cozy, quiet and spotless. Waking up to the courtyard light through that arched window was the best part of my work trip. Self check-in was smooth and the Wi-Fi was fast.' },
  { sample: true, rating: 5, name: 'Meera & family', stay: 'Terrace Residence', text: 'We came for a family wedding and Varna Stays made it so easy. The kids loved the jhoola, the terrace evenings were magical and the kitchen had everything we needed.' },
  { sample: true, rating: 5, name: 'Karthik', stay: 'The Palm Suite', text: 'Booked for three nights, extended to a week. Comfortable bed, great AC, and the host replied on WhatsApp within minutes every time. Easily the best value stay in the area.' },
  { sample: true, rating: 4, name: 'Sophie', stay: 'Courtyard Studio', text: 'A calm little oasis after long days exploring the old city. Loved the block-printed linen and brass details. Small studio, but thoughtfully designed and very clean.' },
  { sample: true, rating: 5, name: 'Aditya', stay: 'Terrace Residence', text: 'Stylish, cozy and properly equipped for a group of six. Felt far more personal than a hotel. Varna Stays is now our default whenever we visit Hyderabad.' },
];

export const apartmentTypes = ['Studio', '1BHK', '2BHK', '3BHK'];

export const landmarks = [
  ['Golconda Fort', 190, 330],
  ['Jubilee Hills', 285, 270],
  ['Banjara Hills', 350, 345],
  ['HITEC City', 150, 215],
  ['Gachibowli', 95, 300],
  ['Hussain Sagar', 470, 300],
  ['Begumpet', 430, 205],
  ['Secunderabad', 560, 170],
  ['Necklace Road', 505, 345],
  ['Charminar', 520, 485],
  ['Salar Jung Museum', 560, 430],
  ['Mehdipatnam', 270, 410],
];
