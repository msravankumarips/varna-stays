// Guide pages: one page per real search guests make, written only from facts in src/data.js.
// Only add a page for an area where Varna Stays really has a home. Thin "area" pages hurt rankings.
// `places` are full names from the stay's `nearby` list, so drive times always match the stay page.

export const guides = [
  {
    slug: 'service-apartments-gachibowli',
    stay: 'sunleaf',
    nav: 'Gachibowli Apartment',
    title: '1 BHK Service Apartment in Gachibowli, Hyderabad | Varna Stays',
    description:
      'Looking for service apartments in Gachibowli? The Sunleaf is a private, fully furnished 1BHK with kitchen, Wi-Fi, AC and free parking. Short and long stays.',
    h1: ['Service Apartment', 'in Gachibowli'],
    crumb: 'Service Apartment in Gachibowli',
    image: ['sunleaf-2', 'Living Room'],
    intro: [
      'The Sunleaf is our furnished 1BHK in Gachibowli, Hyderabad. You get the whole home: living room, bedroom, kitchen, bathroom and a private balcony, with nothing shared.',
      'It works like a service apartment, but it feels like somebody’s home. Cook when you want to, do your laundry, work at the dining table, and sit out on the balcony with your chai.',
    ],
    sections: [
      {
        title: 'What you get',
        rows: [
          ['The home', 'Entire 1BHK, up to 3 guests'],
          ['Bedroom', 'Double bed, fresh linen, AC and a 4-door wardrobe'],
          ['Kitchen', 'Fridge, induction cooktop, rice cooker, pans and plates'],
          ['Laundry', 'Washing machine'],
          ['Wi-Fi and TV', 'High-speed Wi-Fi and a smart TV'],
          ['Parking', 'Free'],
          ['Check-in', 'Self check-in from 12:00 pm'],
          ['Length of stay', 'Nights, weeks or months'],
        ],
      },
      {
        title: 'Close to work',
        note: 'Approx. midday drive times. Allow extra time at peak hours.',
        places: ['Wipro', 'Infosys', 'Microsoft', 'Amazon (HYD13)', 'DLF Cyber City', 'Mindspace', 'Indian School of Business (ISB)', 'IIIT Hyderabad', 'Continental Hospitals', 'AIG Hospitals'],
      },
    ],
    faqs: [
      ['Is The Sunleaf a full apartment or a room?', 'A full apartment. You get the entire 1BHK to yourself, including the kitchen, bathroom and balcony.'],
      ['Can I book for a month or longer?', 'Yes. Weekly and monthly stays are welcome. The kitchen, washing machine and large wardrobe make longer stays easy.'],
      ['Can I cook in the apartment?', 'Yes. There is a fridge, an induction cooktop, a rice cooker, non-stick pans, plates and cutlery. There is no gas stove.'],
      ['How far is the apartment from the Gachibowli IT offices?', 'At midday, Infosys, Wipro and Microsoft are each about 9 minutes by car, and DLF Cyber City is about 15 minutes. Peak hours take longer.'],
    ],
    also: ['stay-near-us-consulate-hyderabad', 'Here for a US visa interview? Read our consulate guide'],
  },
  {
    slug: 'stay-near-us-consulate-hyderabad',
    stay: 'sunleaf',
    nav: 'Near US Consulate',
    title: '1BHK Stay near US Consulate, Hyderabad | Varna Stays',
    description:
      'A private 1BHK about 9 minutes by car from the US Consulate in Nanakramguda, Hyderabad. A homely option next to hotels, for visa interviews and families.',
    h1: ['Stay near the', 'US Consulate'],
    crumb: 'Stay near the US Consulate, Hyderabad',
    image: ['sunleaf-3', 'Bedroom'],
    intro: [
      'Coming to Hyderabad for a US visa interview? The Sunleaf is a private 1BHK in Gachibowli, about 9 minutes by car from the US Consulate in Nanakramguda at midday.',
      'If you have been comparing hotels near the US Consulate, this is the homely option: a quiet bedroom the night before, a kitchen for an early breakfast, and space for the family to wait together.',
    ],
    sections: [
      {
        title: 'Your two visa stops',
        note: 'Approx. midday drive times from The Sunleaf. Always follow the address and time on your own appointment letter.',
        places: ['US Consulate, Nanakramguda', 'HITEC City Metro Station (US visa biometrics centre)'],
      },
      {
        title: 'Good for interview day',
        rows: [
          ['Sleep', 'Quiet bedroom with a double bed, fresh linen and AC'],
          ['Breakfast', 'Your own kitchen, at any hour'],
          ['Get ready', 'Hot water, a full-length mirror and a large wardrobe'],
          ['Paperwork', 'High-speed Wi-Fi and a dining table to spread out on'],
          ['Family', 'Up to 3 guests in the entire home'],
          ['Arrival', 'Self check-in from 12:00 pm, free parking'],
        ],
      },
      {
        title: 'Also nearby',
        places: ['Rajiv Gandhi International Airport', 'Continental Hospitals', 'IKEA Hyderabad', 'Golconda Fort'],
      },
    ],
    faqs: [
      ['How far is The Sunleaf from the US Consulate in Hyderabad?', 'About 9 minutes by car at midday. The consulate is in Nanakramguda. Leave extra time in the morning rush.'],
      ['Is the US visa biometrics centre in the same place as the consulate?', 'No. The visa application centre is at HITEC City Metro Station, about 22 minutes by car from The Sunleaf at midday. Check your appointment letter for the address of each visit.'],
      ['Can my family stay with me?', 'Yes, up to 3 guests can stay. Every guest needs a valid government photo ID before check-in.'],
      ['What time can I check in?', 'Self check-in is from 12:00 pm and check-out is by 11:00 am.'],
    ],
    also: ['service-apartments-gachibowli', 'Staying longer? See our service apartment in Gachibowli'],
  },
  {
    slug: 'stay-near-aig-hospital-gachibowli',
    stay: 'sunleaf',
    nav: 'For Hospital Visits',
    title: 'Stay near AIG & Continental Hospitals, Gachibowli | Varna Stays',
    description:
      'A private 1BHK for hospital visits in Gachibowli: about 13 minutes from Continental Hospitals and 19 from AIG Hospitals. Kitchen, washing machine, family space.',
    h1: ['Stay near', 'AIG Hospitals'],
    crumb: 'Stay near AIG Hospitals, Gachibowli',
    image: ['sunleaf-6', 'Kitchen'],
    intro: [
      'Hospital trips are easier when you have a proper home to come back to. The Sunleaf is a private 1BHK in Gachibowli, about 19 minutes by car from AIG Hospitals at midday.',
      'Hotels near AIG Hospitals may be closer to the door. What you get here is space and quiet: a kitchen for simple home food, a washing machine, and a living room where family can rest between visits.',
    ],
    sections: [
      {
        title: 'Hospitals nearby',
        note: 'Approx. midday drive times from The Sunleaf. Allow extra time at peak hours.',
        places: ['Continental Hospitals', 'Rainbow Children’s Hospital, Financial District', 'AIG Hospitals', 'CARE Hospitals, HITEC City'],
      },
      {
        title: 'Good for longer care',
        rows: [
          ['Food', 'Your own kitchen with fridge, induction cooktop and rice cooker'],
          ['Rest', 'Bedroom with a double bed, fresh linen and AC'],
          ['Laundry', 'Washing machine in the home'],
          ['Family', 'Up to 3 guests, entire home, nothing shared'],
          ['Coming and going', 'Lift in the building, self check-in from 12:00 pm, free parking'],
          ['Length of stay', 'Nights, weeks or months'],
        ],
      },
    ],
    faqs: [
      ['How far is The Sunleaf from AIG Hospitals, Gachibowli?', 'About 19 minutes by car at midday. Allow extra time at peak hours.'],
      ['Which other hospitals are near The Sunleaf?', 'Continental Hospitals is about 13 minutes by car, Rainbow Children’s Hospital in the Financial District about 17, and CARE Hospitals in HITEC City about 20, all at midday. Going to a different hospital? Send us its name on WhatsApp and we will tell you how far it is.'],
      ['Is it a hospital friendly stay?', 'It is set up for families on hospital trips: a kitchen for home food, a washing machine, a quiet bedroom, self check-in and stays of a night, a week or longer. It is a private home, so there are no nurses or medical equipment.'],
      ['Can we extend if treatment takes longer?', 'Yes, if the home is free on those dates. Message us on WhatsApp as early as you can and we will check.'],
      ['Can we cook for the patient?', 'Yes. The kitchen has a fridge, an induction cooktop, a rice cooker, pans and plates. There is no gas stove.'],
      ['Is the home suitable for someone with limited mobility?', 'The building has a lift. Please still ask us on WhatsApp before you book. Tell us what you need and we will tell you honestly if the home suits.'],
    ],
    also: ['service-apartments-gachibowli', 'See everything in our Gachibowli service apartment'],
  },
  {
    slug: 'stay-near-isb-hyderabad',
    stay: 'sunleaf',
    nav: 'Near ISB',
    title: 'Stay near ISB Hyderabad: Private 1BHK | Varna Stays',
    description:
      'A private 1BHK about 7 minutes by car from the Indian School of Business (ISB), Hyderabad. Room for up to 3, with a kitchen, Wi-Fi and free parking.',
    h1: ['Stay near', 'ISB Hyderabad'],
    crumb: 'Stay near ISB, Hyderabad',
    image: ['sunleaf-8', 'Reading Corner'],
    intro: [
      'Visiting the Indian School of Business? The Sunleaf is a private 1BHK in Gachibowli, about 7 minutes by car from the ISB campus at midday.',
      'It suits an interview, a short course, a convocation or a family visit. If you have been looking at hotels near ISB, here you get a whole home for up to 3 guests at about ₹2,600 a night.',
    ],
    sections: [
      {
        title: 'Around the campus',
        note: 'Approx. midday drive times from The Sunleaf. Allow extra time at peak hours.',
        places: ['Indian School of Business (ISB)', 'IIIT Hyderabad', 'University of Hyderabad', 'Gachibowli Stadium', 'Raidurg Metro Station', 'Rajiv Gandhi International Airport'],
      },
      {
        title: 'For your visit',
        rows: [
          ['Interview day', 'A quiet bedroom, a full-length mirror and hot water'],
          ['Study', 'High-speed Wi-Fi and a dining table to work at'],
          ['Parents', 'Up to 3 guests in the entire home'],
          ['Meals', 'Your own kitchen with fridge and induction cooktop'],
          ['Laundry', 'Washing machine, handy for longer courses'],
          ['Arrival', 'Self check-in from 12:00 pm, free parking'],
        ],
      },
      {
        title: 'Food and daily needs',
        note: 'Approx. drive times.',
        places: ['Ratnadeep Super Market, Gowlidoddi', 'Pista House, Gachibowli', 'Third Wave Coffee, The Platina, Gachibowli', 'IKEA Hyderabad'],
      },
    ],
    faqs: [
      ['How far is The Sunleaf from ISB Hyderabad?', 'About 7 minutes by car at midday. Peak hours can take longer.'],
      ['Is The Sunleaf part of ISB?', 'No. It is a private home run by Varna Stays, not campus housing. We have no link with ISB.'],
      ['Can my parents stay with me?', 'Yes, up to 3 guests can stay. There is one bedroom with a double bed, so ask us on WhatsApp about sleeping plans for a third guest.'],
      ['Can I stay for the length of a course?', 'Yes. Weekly and monthly stays are welcome. Ask us for a long stay price.'],
    ],
    also: ['stay-near-financial-district-hyderabad', 'Here for work instead? Read our Financial District guide'],
  },
  {
    slug: 'stay-near-financial-district-hyderabad',
    stay: 'sunleaf',
    nav: 'For Work Trips',
    title: 'Stay near Wipro, Infosys & Financial District | Varna Stays',
    description:
      'On a work trip to the Financial District or Nanakramguda? Stay in a private 1BHK about 9 minutes from Infosys, Wipro and Microsoft, with kitchen and Wi-Fi.',
    h1: ['Stay near the', 'Financial District'],
    crumb: 'Stay near the Financial District, Hyderabad',
    image: ['sunleaf-4', 'Dining Nook'],
    intro: [
      'Working in the Financial District or Nanakramguda for a few days or a few months? The Sunleaf is a private 1BHK in Gachibowli, about 9 minutes by car from Infosys, Wipro and Microsoft at midday.',
      'Hotels in Nanakramguda and the Financial District give you a room. Here you come back to a living room, a kitchen and a balcony, for about ₹2,600 a night for the entire home.',
    ],
    sections: [
      {
        title: 'Your commute',
        note: 'Approx. midday drive times from The Sunleaf. Office hours are slower, so leave extra time.',
        places: ['Infosys', 'Wipro', 'Microsoft', 'Amazon (HYD13)', 'DLF Cyber City', 'Mindspace', 'Raidurg Metro Station', 'Rajiv Gandhi International Airport'],
      },
      {
        title: 'After work',
        rows: [
          ['Work from home', 'High-speed Wi-Fi and a dining table'],
          ['Dinner', 'Fridge, induction cooktop, rice cooker and pans'],
          ['Clothes', 'Washing machine and a 4-door wardrobe'],
          ['Rest', 'AC bedroom, smart TV and a private balcony'],
          ['Car', 'Free parking'],
          ['Late arrival', 'Self check-in any time after 12:00 pm'],
        ],
      },
      {
        title: 'Moving to Hyderabad?',
        rows: [
          ['First weeks', 'Weekly and monthly stays while you look for a home'],
          ['Family', 'Up to 3 guests'],
          ['Bigger home', 'Ask us for a 2BHK or 3BHK and we will look for one'],
        ],
      },
    ],
    faqs: [
      ['How far is The Sunleaf from the Financial District offices?', 'At midday, Infosys, Wipro and Microsoft are each about 9 minutes by car, and Amazon (HYD13) is about 12 minutes. Office hours take longer.'],
      ['Is there a stay near Wipro and Infosys in Gachibowli?', 'Yes. The Sunleaf is an entire 1BHK in Gachibowli, about 9 minutes by car from the Wipro campus and about 9 minutes from the Infosys campus at midday.'],
      ['Can I arrive late at night?', 'Yes. It is self check-in, so you can let yourself in any time after 12:00 pm. Please send photo ID for every guest first.'],
      ['Can I stay for a month?', 'Yes. Monthly stays are welcome. Ask us on WhatsApp for a long stay price.'],
      ['Is Nanakramguda close?', 'Yes. The US Consulate in Nanakramguda is about 9 minutes by car at midday.'],
    ],
    also: ['service-apartments-gachibowli', 'See everything in our Gachibowli service apartment'],
  },
  {
    slug: 'monthly-stays-hyderabad',
    stay: 'sunleaf',
    nav: 'Monthly Stays',
    title: 'Service Apartment for Monthly Rent, Hyderabad | Varna Stays',
    description:
      'Need a service apartment in Hyderabad for a month or longer? The Sunleaf is a furnished 1BHK in Gachibowli with kitchen, washing machine, Wi-Fi and parking.',
    h1: ['Monthly Stays', 'in Hyderabad'],
    crumb: 'Service Apartment for Monthly Rent in Hyderabad',
    image: ['sunleaf-5', 'Bedroom and Wardrobe'],
    intro: [
      'Staying in Hyderabad for a month or more? The Sunleaf is a furnished 1BHK service apartment in Gachibowli that you can take by the week or the month. The entire home is yours, up to 3 guests.',
      'It suits the weeks when a hotel room feels too small and an empty flat is too much work: a new job, a long project, a hospital stay in the family, or time to look for your own place.',
    ],
    sections: [
      {
        title: 'Ready to live in',
        rows: [
          ['Cooking', 'Fridge, induction cooktop, rice cooker, pans, plates and cutlery'],
          ['Laundry', 'Washing machine in the home'],
          ['Storage', 'Large 4-door wardrobe'],
          ['Work', 'High-speed Wi-Fi and a dining table to work at'],
          ['Rest', 'Double bed, AC, smart TV and a private balcony'],
          ['Vehicle', 'Free parking'],
        ],
      },
      {
        title: 'How a monthly stay works',
        rows: [
          ['1. Send your dates', 'Tell us on WhatsApp when you arrive, how long you need and how many guests'],
          ['2. Get your price', 'Single nights are about ₹2,600. For a week or a month, we send you a long stay price for your dates'],
          ['3. Share your ID', 'Every guest needs a valid government photo ID before check-in'],
          ['4. Let yourself in', 'Self check-in from 12:00 pm'],
        ],
      },
      {
        title: 'Everyday places nearby',
        note: 'Approx. drive times. Allow extra time at peak hours.',
        places: ['Ratnadeep Super Market, Gowlidoddi', 'DMart, Nallagandla', 'Infosys', 'Microsoft', 'Continental Hospitals', 'Raidurg Metro Station'],
      },
    ],
    faqs: [
      ['How much is a service apartment in Hyderabad for a month?', 'It depends on the area, the size and your dates. At The Sunleaf a single night is about ₹2,600, and we give a separate long stay price for a month. Send us your dates on WhatsApp and we will confirm the amount and what it includes before you book.'],
      ['Do I need to bring furniture or kitchen things?', 'No. The home is fully furnished, with linen, a fridge, an induction cooktop, a rice cooker, pans, plates and a washing machine. There is no gas stove.'],
      ['Can my family stay with me for the month?', 'Yes, up to 3 guests can stay. It is a 1BHK with one bedroom and one bathroom. For a bigger group, send us a request and we will look for the right home.'],
      ['Can I start with a week and stay longer?', 'Yes, if the next dates are still free. Tell us early so we can keep them for you.'],
    ],
    also: ['service-apartments-gachibowli', 'Staying a few nights? See our service apartment in Gachibowli'],
  },
  {
    slug: 'stay-near-gachibowli-stadium',
    stay: 'sunleaf',
    nav: 'Near the Stadium',
    title: 'Stay near Gachibowli Stadium (GMC Balayogi) | Varna Stays',
    description:
      'A private 1BHK about 11 minutes by car from Gachibowli Stadium, the GMC Balayogi sports complex. For concerts, matches, runs and training camps.',
    h1: ['Stay near', 'Gachibowli Stadium'],
    crumb: 'Stay near Gachibowli Stadium, Hyderabad',
    image: ['sunleaf-2', 'Living Room'],
    intro: [
      'Coming for a concert, a match, a run or a training camp? The Sunleaf is a private 1BHK in Gachibowli, about 11 minutes by car from Gachibowli Stadium at midday.',
      'The stadium’s full name is the G M C Balayogi Athletic Stadium. It is part of a sports complex beside IIIT Hyderabad, and the G M C Balayogi Indoor Stadium is beside IIIT too. If your ticket or entry form says GMC Balayogi, this is the area.',
    ],
    sections: [
      {
        title: 'Around the stadium',
        note: 'Approx. midday drive times from The Sunleaf. Event traffic is much slower.',
        places: ['Gachibowli Stadium', 'IIIT Hyderabad', 'University of Hyderabad', 'Raidurg Metro Station', 'Sarath City Capital Mall', 'Rajiv Gandhi International Airport'],
      },
      {
        title: 'For event nights',
        rows: [
          ['Before', 'Self check-in from 12:00 pm, so you can drop your bags and rest first'],
          ['After', 'Come back whenever the show ends and let yourself in'],
          ['Car', 'Free parking at the home'],
          ['Next day', 'Check-out by 11:00 am'],
        ],
      },
      {
        title: 'For players and parents',
        rows: [
          ['Food', 'Kitchen with fridge, induction cooktop and rice cooker'],
          ['Kit', 'Washing machine in the home'],
          ['Rest', 'Double bed, AC and hot water'],
          ['Length of stay', 'A weekend, a week or a whole camp'],
          ['Teams', 'The Sunleaf takes up to 3 guests. For more, ask us and we will look for the right home'],
        ],
      },
    ],
    faqs: [
      ['How far is The Sunleaf from Gachibowli Stadium?', 'About 11 minutes by car at midday. On an event night the last stretch is slow, so leave early.'],
      ['Is GMC Balayogi Stadium the same as Gachibowli Stadium?', 'Yes. Gachibowli Stadium is the everyday name for the G M C Balayogi Athletic Stadium. The G M C Balayogi Indoor Stadium, once called Gachibowli Indoor Stadium, is a separate hall in the same area. Check your ticket for which one you need.'],
      ['Can we come back late after a concert?', 'Yes. You have the whole home to yourself and let yourself in. Please keep the noise low so the neighbours can sleep.'],
      ['How many people can stay?', 'Up to 3 guests. Every guest needs a valid government photo ID before check-in.'],
    ],
    also: ['blog/gachibowli-stadium-guide', 'What is on, gates and getting home: read our stadium guide'],
  },
  {
    slug: 'stay-near-iiit-university-of-hyderabad',
    stay: 'sunleaf',
    nav: 'Near IIIT and UoH',
    title: 'Stay near IIIT & University of Hyderabad | Varna Stays',
    description:
      'Visiting IIIT Hyderabad or the University of Hyderabad? A private 1BHK in Gachibowli, about 9 minutes from IIIT and 13 from the university by car.',
    h1: ['Stay near IIIT', 'and the University', 'of Hyderabad'],
    crumb: 'Stay near IIIT and University of Hyderabad',
    image: ['sunleaf-4', 'Dining Nook'],
    intro: [
      'Two of the city’s big campuses are close to Gachibowli. The Sunleaf, our private 1BHK, is about 9 minutes by car from IIIT Hyderabad and about 13 minutes from the University of Hyderabad, often called HCU or UoH.',
      'Families stay for admissions, exams and move-in days. Researchers and visiting speakers stay for conferences and longer projects. Either way you get the entire home, not a room.',
    ],
    sections: [
      {
        title: 'Campus by campus',
        note: 'Approx. midday drive times from The Sunleaf. Large campuses have more than one gate, so check yours.',
        places: ['IIIT Hyderabad', 'University of Hyderabad', 'Indian School of Business (ISB)', 'Gachibowli Stadium', 'Botanical Garden', 'Raidurg Metro Station'],
      },
      {
        title: 'Helpful on campus trips',
        rows: [
          ['Exam morning', 'Quiet bedroom, hot water and your own kitchen for an early breakfast'],
          ['Move-in day', 'Free parking for the car and space to sort the bags'],
          ['Conference', 'High-speed Wi-Fi and a dining table to finish the slides'],
          ['Parents', 'Up to 3 guests in the entire home'],
        ],
      },
      {
        title: 'Shopping for a hostel room',
        note: 'Approx. drive times.',
        places: ['DMart, Nallagandla', 'Ratnadeep Super Market, Nallagandla', 'IKEA Hyderabad', 'Sarath City Capital Mall'],
      },
    ],
    faqs: [
      ['How far is The Sunleaf from IIIT Hyderabad?', 'About 9 minutes by car at midday.'],
      ['How far is it from the University of Hyderabad?', 'About 13 minutes by car at midday. The campus is large, so the time depends on your gate and department.'],
      ['Is this campus accommodation?', 'No. It is a private home run by Varna Stays. We have no link with IIIT Hyderabad or the University of Hyderabad.'],
      ['Can I book for a semester project?', 'Ask us. Weekly and monthly stays are welcome when the dates are free, and we give a long stay price.'],
    ],
    also: ['stay-near-isb-hyderabad', 'Going to ISB instead? Read our ISB guide'],
  },
];
