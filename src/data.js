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
    slug: 'sunleaf',
    name: 'The Sunleaf',
    short: 'Sunleaf N°1',
    type: '1BHK',
    size: null, // add the size in m² if you want it shown
    guests: 3,
    tag: 'Near US Consulate',
    // Page heading (H1) and SEO
    heading: 'Spacious Furnished 1BHK in Gachibowli, Hyderabad',
    seoTitle: 'Spacious 1BHK in Gachibowli near US Consulate | Varna Stays',
    seoDescription:
      'Spacious, fully furnished 1BHK in Gachibowli, Hyderabad. Near the US Consulate, Infosys and ISB. Self check-in, free parking, short and long stays.',
    blurb:
      'A spacious, private 1BHK in Gachibowli where the entire home is yours. Teal sofa, warm lamps, a calm bedroom and a private balcony, minutes from the US Consulate, ISB and the IT offices.',
    intro:
      'Welcome to The Sunleaf by Varna Stays. A spacious, private and comfortable 1BHK where the entire home is yours. Suitable for short and long stays.',
    description:
      'Tucked into Urmila Enclave in Gachibowli, this home is set up the way we would want it ourselves. A bright living room with a teal sofa and soft lamps, a quiet bedroom with fresh linen and a big wardrobe, a little olive-green dining nook, a practical kitchen and a sunny balcony for your morning chai. Nothing is shared, so you can settle in, unpack properly and feel at home, whether you are here for two nights or two months. We call it The Sunleaf for the two things you notice first: warm golden light and green plants in every room.',
    images: [
      ['Living Room', 'sunleaf-1', 'Living room with teal sofa and smart TV at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Living Room, Wide View', 'sunleaf-2', 'Spacious living room with sofa, coffee table and plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Bedroom', 'sunleaf-3', 'Bedroom with double bed, fresh linen and AC at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Dining Nook', 'sunleaf-4', 'Dining table with two olive-green chairs at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Bedroom and Wardrobe', 'sunleaf-5', 'Bedroom with double bed and large 4-door wardrobe at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Kitchen', 'sunleaf-6', 'Kitchen with fridge, induction cooktop and sink at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Private Balcony', 'sunleaf-7', 'Private balcony with two chairs and hanging plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Reading Corner', 'sunleaf-8', 'Floor lamp and plants in the living room corner at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Smart TV and Lamp', 'sunleaf-9', 'Smart TV, floor lamp and coffee table in the living room at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Kitchen Counter', 'sunleaf-10', 'Kitchen counter with rice cooker, induction cooktop and plates at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Full-length Mirror', 'sunleaf-11', 'Full-length mirror with plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Bedside Lamp', 'sunleaf-12', 'Mosaic bedside lamp glowing in the bedroom at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Wall Art', 'sunleaf-13', 'Warm abstract wall art in the living room at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
      ['Kitchen Shelf', 'sunleaf-14', 'Open kitchen shelf with plates, bowls and mugs at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad'],
    ],
    // Key facts
    features: [
      ['Bedrooms', '1'],
      ['Bathrooms', '1'],
      ['Maximum Guests', 'Up to 3'],
      ['The Home', 'Entire home, nothing shared'],
      ['Check-in', 'Self check-in'],
      ['Parking', 'Free parking'],
    ],
    space: [
      ['Living Room', 'Comfortable sofa, smart TV, floor lamp, coffee table and plants'],
      ['Bedroom', 'Double bed with fresh linen, AC, bedside table with lamp and a large 4-door wardrobe'],
      ['Dining', 'Dining table for your meals and morning chai'],
      ['Kitchen', 'Fridge, induction cooktop (no gas stove), rice cooker, non-stick pans, plates, cutlery, bowls, mugs and open shelves'],
      ['Bathroom', 'Western toilet, washbasin with mirror and a geyser for hot water'],
      ['Laundry', 'Washing machine'],
      ['Balcony', 'Private balcony'],
      ['Also', 'High-speed Wi-Fi, full-length mirror and free parking'],
    ],
    suits: ['US visa interviews', 'Work trips', 'Hospital visits', 'Relocating to Hyderabad', 'Long stays'],
    // Approx. midday drive times (Google Maps)
    nearby: [
      ['Indian School of Business (ISB)', 7],
      ['Wipro', 9],
      ['US Consulate, Nanakramguda', 9],
      ['Infosys', 9],
      ['Microsoft', 9],
      ['IIIT Hyderabad', 9],
      ['Gachibowli Stadium', 11],
      ['Amazon (HYD13)', 12],
      ['Continental Hospitals', 13],
      ['University of Hyderabad', 13],
      ['DLF Cyber City', 15],
      ['Rainbow Children’s Hospital, Financial District', 17],
      ['Sarath City Capital Mall', 18],
      ['AIG Hospitals', 19],
      ['Raidurg Metro Station', 19],
      ['IKEA Hyderabad', 19],
      ['Botanical Garden', 19],
      ['CARE Hospitals, HITEC City', 20],
      ['HITEC City Metro Station (US visa biometrics centre)', 22],
      ['Mindspace', 23],
      ['Shilparamam', 23],
      ['Durgam Cheruvu Cable Bridge', 25],
      ['Inorbit Mall', 26],
      ['Golconda Fort', 33],
      ['Rajiv Gandhi International Airport', 40],
      ['Charminar', 'About 1 hour'],
    ],
    rules: [
      ['Check-in', 'From 12:00 pm'],
      ['Check-out', 'By 10:00 am'],
      ['Photo ID', 'Valid government photo ID for every guest before check-in'],
      ['Security Camera', 'One exterior camera covers the main entrance door and corridor only, never inside the home'],
      ['Parties', 'No parties or events'],
      ['Smoking', 'No smoking indoors'],
      ['Neighbours', 'Please respect quiet hours'],
    ],
    // Your listing links. Leave empty ('') to hide a button.
    airbnb: '', // e.g. 'https://www.airbnb.co.in/rooms/123456'
    bookingCom: '', // e.g. 'https://www.booking.com/hotel/in/....html'
    faqs: [
      ['What are the check-in and check-out times?', 'Check-in is from 12:00 pm and check-out is by 10:00 am. Check-in is self check-in, so you can let yourself in any time after 12:00 pm.'],
      ['Is parking available?', 'Yes. Parking is free for guests.'],
      ['Is there Wi-Fi?', 'Yes. The home has free high-speed Wi-Fi.'],
      ['How many guests can stay?', 'Up to 3 guests. Every guest needs a valid government photo ID before check-in.'],
      ['Is the whole flat private?', 'Yes. You get the entire home, with nothing shared: living room, bedroom, kitchen, bathroom and the private balcony.'],
      ['How far is the US Consulate?', 'The US Consulate in Nanakramguda is about a 9 minute drive at midday. The HITEC City Metro Station, home to the US visa biometrics centre, is about 22 minutes. Allow extra time at peak hours.'],
      ['Do you allow long stays?', 'Yes. Weekly and monthly stays are very welcome, and the kitchen, washing machine and big wardrobe make longer stays easy.'],
    ],
    pin: [95, 300],
    geo: [17.4401, 78.3489], // approximate: Gachibowli. Replace with your exact pin if you want.
    area: 'Gachibowli',
  },
];

// Guest reviews: REAL reviews only, copied from Airbnb or Booking.com. Never write or invent reviews.
// Format: { rating: 5, name: 'Guest first name', stay: 'The Sunleaf', source: 'Airbnb', text: '...' }
// The home page shows the reviews section only when this list has reviews in it.
export const reviews = [];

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
