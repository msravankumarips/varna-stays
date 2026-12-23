// Single source of truth for Varna Stays content.
// Details marked "sample" are placeholders: confirm them before launch.

export const site = {
  name: 'Varna Stays',
  city: 'Hyderabad',
  email: 'varnastays1@gmail.com',
  phone: '+91 90327 70725',
  instagram: 'https://www.instagram.com/', // placeholder: replace with your real profile link
  // Your WhatsApp number: country code + number, digits only (e.g. 919876543210). Bookings and enquiries are sent here.
  whatsappNumber: '919032770725',
  // Email and phone above are real, so they are included in Google's structured data (scripts/seo.mjs).
  contactConfirmed: true,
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
      'Entire furnished 1BHK in Gachibowli, Hyderabad, about ₹2,600 a night. Near the US Consulate, Infosys and ISB. Self check-in and free parking.',
    blurb:
      'A spacious, private 1BHK in Gachibowli where the entire home is yours. Teal sofa, warm lamps, a calm bedroom and a private balcony, minutes from the US Consulate, ISB and the IT offices.',
    intro:
      'Welcome to The Sunleaf by Varna Stays. A spacious, private and comfortable 1BHK where the entire home is yours. Suitable for short and long stays.',
    description:
      'Tucked into Urmila Enclave in Gachibowli, this home is set up the way we would want it ourselves. A bright living room with a teal sofa and soft lamps, a quiet bedroom with fresh linen and a big wardrobe, a little olive-green dining nook, a practical kitchen and a sunny balcony for your morning chai. Nothing is shared, so you can settle in, unpack properly and feel at home, whether you are here for two nights or two months. We call it The Sunleaf for the two things you notice first: warm golden light and green plants in every room.',
    // which photos scroll at the top of the stay page (positions in the images list, starting at 0)
    gallery: [1, 0, 10, 7, 6, 4, 5, 3],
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
    // Room-by-room photo groups (shown on the stay page)
    rooms: [
      { name: 'Living Room', text: 'A bright, spacious living room with a teal sofa, smart TV, floor lamps, a coffee table and plenty of plants.', photos: [
        ['rooms/sunleaf-living-1', 'Teal sofa with cushions and mustard throw at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-living-2', 'Living room with sofa, TV and floor lamp at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-living-3', 'Living room with sofa and wall art at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 738],
        ['rooms/sunleaf-living-4', 'Smart TV, floor lamp and coffee table at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-living-5', 'Corner floor lamp with plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-living-6', 'Paisley floor lamp in the living room corner at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-living-7', 'Full-length mirror with plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-living-8', 'Warm abstract wall art at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-living-9', 'Carved wooden drummer on the lamp shelf at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-living-10', 'Wide view of the living room with teal sofa at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 800],
        ['rooms/sunleaf-living-11', 'Living room with snack basket and plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
      ] },
      { name: 'Bedroom', text: 'A calm bedroom with a double bed, fresh floral linen, AC, a bedside lamp and a large 4-door wardrobe.', photos: [
        ['rooms/sunleaf-bedroom-1', 'Double bed with floral linen and AC at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-bedroom-2', 'Bedroom with double bed and 4-door wardrobe at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 754],
        ['rooms/sunleaf-bedroom-3', 'Double bed with pink cushions and wardrobe at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 754],
        ['rooms/sunleaf-bedroom-4', 'Bedroom with warm bedside lamp at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-bedroom-5', 'Bright bedroom with double bed at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-bedroom-6', 'Bedroom in soft evening light at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-bedroom-7', 'Mosaic bedside lamp glowing at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
      ] },
      { name: 'Dining', text: 'A little dining nook with olive-green chairs, for meals, work and morning chai.', photos: [
        ['rooms/sunleaf-dining-1', 'Dining table with olive-green chairs at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-dining-2', 'Corner dining nook with two chairs at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-dining-3', 'Dining table with green chairs and a plant at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
        ['rooms/sunleaf-dining-4', 'Dining nook in warm light at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
      ] },
      { name: 'Kitchen', text: 'A practical kitchen with fridge, induction cooktop, rice cooker, non-stick pans and everything you need to cook.', photos: [
        ['rooms/sunleaf-kitchen-1', 'Kitchen with fridge, sink and induction cooktop at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-kitchen-2', 'Kitchen counter with rice cooker and induction cooktop at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-kitchen-3', 'Open shelf with plates, bowls and mugs at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 947],
        ['rooms/sunleaf-kitchen-4', 'Kitchen shelves with plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 900],
        ['rooms/sunleaf-kitchen-5', 'Non-stick pans at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 1200, 494],
      ] },
      { name: 'Balcony', text: 'A private balcony with two chairs and hanging plants, for slow mornings.', photos: [
        ['rooms/sunleaf-balcony-1', 'Private balcony with two olive chairs and plants at The Sunleaf, Varna Stays 1BHK in Gachibowli, Hyderabad', 900, 1200],
      ] },
    ],
    // Key facts
    // Standard price in rupees, shown on this page and the Stays page. The FAQ and seoDescription repeat it: change them together.
    price: 2600,
    features: [
      ['Rooms', '1 bedroom, 1 bathroom'],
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
      ['Also', 'High-speed Wi-Fi, full-length mirror, a lift in the building and free parking'],
    ],
    suits: ['US visa interviews', 'Work trips', 'Hospital visits', 'Relocating to Hyderabad', 'Long stays'],
    // Approx. midday drive times (Google Maps). [full name, minutes, short label for the diagram, group, [lat, lng] (approx.)]
    // Groups: work, health, travel, explore
    nearby: [
      ['Indian School of Business (ISB)', 7, 'ISB', 'edu', [17.4307, 78.3370]],
      ['Wipro', 9, 'Wipro', 'work', [17.4229, 78.3410]],
      ['US Consulate, Nanakramguda', 9, 'US Consulate', 'gov', [17.4180, 78.3420]],
      ['Infosys', 9, 'Infosys', 'work', [17.4262, 78.3392]],
      ['Microsoft', 9, 'Microsoft', 'work', [17.4318, 78.3427]],
      ['IIIT Hyderabad', 9, 'IIIT Hyderabad', 'edu', [17.4455, 78.3489]],
      ['Gachibowli Stadium', 11, 'Gachibowli Stadium', 'sights', [17.4479, 78.3490]],
      ['Amazon (HYD13)', 12, 'Amazon HYD13', 'work', [17.4183, 78.3485]],
      ['Continental Hospitals', 13, 'Continental Hospitals', 'health', [17.4177, 78.3466]],
      ['University of Hyderabad', 13, 'University of Hyderabad', 'edu', [17.4569, 78.3263]],
      ['DLF Cyber City', 15, 'DLF Cyber City', 'work', [17.4486, 78.3565]],
      ['Rainbow Children’s Hospital, Financial District', 17, 'Rainbow Hospital', 'health', [17.4155, 78.3410]],
      ['Sarath City Capital Mall', 18, 'Sarath City Mall', 'shop', [17.4572, 78.3637]],
      ['AIG Hospitals', 19, 'AIG Hospitals', 'health', [17.4432, 78.3667]],
      ['Raidurg Metro Station', 19, 'Raidurg Metro', 'travel', [17.4434, 78.3773]],
      ['IKEA Hyderabad', 19, 'IKEA', 'shop', [17.4430, 78.3763]],
      ['Botanical Garden', 19, 'Botanical Garden', 'sights', [17.4579, 78.3583]],
      ['CARE Hospitals, HITEC City', 20, 'CARE Hospitals', 'health', [17.4508, 78.3806]],
      ['HITEC City Metro Station (US visa biometrics centre)', 22, 'HITEC Metro (visa VAC)', 'gov', [17.4505, 78.3810]],
      ['Mindspace', 23, 'Mindspace', 'work', [17.4416, 78.3803]],
      ['Shilparamam', 23, 'Shilparamam', 'sights', [17.4527, 78.3800]],
      ['Durgam Cheruvu Cable Bridge', 25, 'Cable Bridge', 'sights', [17.4296, 78.3902]],
      ['Inorbit Mall', 26, 'Inorbit Mall', 'shop', [17.4344, 78.3866]],
      ['Golconda Fort', 33, 'Golconda Fort', 'sights', [17.3833, 78.4011]],
      ['Rajiv Gandhi International Airport', 40, 'Airport', 'travel', [17.2403, 78.4294]],
      ['Charminar', 60, 'Charminar', 'sights', [17.3616, 78.4747]],
      // Food, cafes and daily needs. Drive times here are our estimates: check them on Google Maps and edit if needed.
      ['Ratnadeep Super Market, Gowlidoddi', 4, 'Ratnadeep', 'mart'],
      ['Sheraton Hyderabad Hotel, Gachibowli', 8, 'Sheraton (dining)', 'food'],
      ['Shah Ghouse Café, Gachibowli', 12, 'Shah Ghouse', 'food'],
      ['Pista House, Gachibowli', 12, 'Pista House', 'food'],
      ['Third Wave Coffee, The Platina, Gachibowli', 12, 'Third Wave Coffee', 'cafe'],
      ['Ratnadeep Super Market, Nallagandla', 13, 'Ratnadeep Nallagandla', 'mart'],
      ['DMart, Nallagandla', 14, 'DMart', 'mart'],
    ],
    rules: [
      ['Check-in from', '12:00 pm'],
      ['Check-out by', '11:00 am'],
      ['Photo ID', 'Valid government photo ID for every guest before check-in'],
      ['Security Camera', 'One exterior camera covers the main entrance door and corridor only, never inside the home'],
      ['Parties, events & shoots', 'Welcome, with music at a decent volume so neighbours are not disturbed'],
      ['Smoking', 'Only on the balcony, never inside the home'],
      ['Neighbours', 'Please respect quiet hours'],
      ['Cancellation', 'Direct bookings: refund if you cancel by 10:00 pm the night before check-in (14 hours before), no refund after that'],
    ],
    // Your listing links. Leave empty ('') to hide a button.
    airbnb: '', // e.g. 'https://www.airbnb.co.in/rooms/123456'
    bookingCom: '', // e.g. 'https://www.booking.com/hotel/in/....html'
    faqs: [
      ['How much does The Sunleaf cost?', 'About ₹2,600 a night for the entire home. The price can change with your dates, so we confirm the exact amount on WhatsApp before you book. Staying a week or a month? Ask us for a long stay price.'],
      ['What are the check-in and check-out times?', 'Check-in is from 12:00 pm and check-out is by 11:00 am. Check-in is self check-in, so you can let yourself in any time after 12:00 pm.'],
      ['Is parking available?', 'Yes. Parking is free for guests.'],
      ['Is there a lift?', 'Yes, the building has a lift.'],
      ['Is there Wi-Fi?', 'Yes. The home has free high-speed Wi-Fi.'],
      ['How many guests can stay?', 'Up to 3 guests. Every guest needs a valid government photo ID before check-in.'],
      ['Is the whole flat private?', 'Yes. You get the entire home, with nothing shared: living room, bedroom, kitchen, bathroom and the private balcony.'],
      ['How far is the US Consulate?', 'The US Consulate in Nanakramguda is about a 9 minute drive at midday. The HITEC City Metro Station, home to the US visa biometrics centre, is about 22 minutes. Allow extra time at peak hours.'],
      ['Which hospitals are near The Sunleaf?', 'By car at midday, Continental Hospitals is about 13 minutes away, Rainbow Children’s Hospital in the Financial District about 17, AIG Hospitals about 19 and CARE Hospitals in HITEC City about 20.'],
      ['Is it close to Wipro, Infosys and ISB?', 'Yes. At midday ISB is about 7 minutes by car, and Wipro, Infosys, Microsoft and IIIT Hyderabad are each about 9 minutes. Gachibowli Stadium, also called GMC Balayogi Stadium, is about 11 minutes.'],
      ['What is the cancellation policy?', 'For direct bookings, you get a refund if you cancel at least 14 hours before check-in time, so by 10:00 pm the night before. After that there is no refund. If you booked on Airbnb or Booking.com, their cancellation terms apply.'],
      ['Do you allow long stays?', 'Yes. Weekly and monthly stays are very welcome, and the kitchen, washing machine and big wardrobe make longer stays easy.'],
    ],
    // Same facts in the format Google reads (scripts/seo.mjs). Keep in step with the text above.
    booking: {
      checkin: '12:00:00+05:30',
      checkout: '11:00:00+05:30',
      bedrooms: 1,
      bathrooms: 1,
      beds: [['Double', 1]],
      amenities: { ac: true, balcony: true, elevator: true, kitchen: true, selfCheckinCheckout: true, tv: true, wifi: true, internetType: 'Free', parkingType: 'Free' },
    },
    pin: [95, 300],
    geo: [17.4396035, 78.3267957], // Urmila Enclave, from the Google Business Profile pin
    mapsUrl: 'https://maps.app.goo.gl/1wgzB68oBH3YEnDv6',
    area: 'Gachibowli',
  },
];

// Guest reviews: REAL reviews only, copied from Airbnb or Booking.com. Never write or invent reviews.
// Format: { rating: 5, name: 'Guest first name', stay: 'The Sunleaf', source: 'Airbnb', date: '2026-01-31', text: '...' }
// The home page shows the reviews section only when this list has reviews in it.
export const reviews = [
  // Short extract from the public Airbnb review
  { rating: 5, name: 'Gummerla', stay: 'The Sunleaf', source: 'Airbnb', date: '2026-12-20', text: 'One of the best stays I’ve experienced so far!' },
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
