// Text for the Imprint, Terms and Privacy pages. Plain facts about how Varna Stays works today.
// Contact details, times and house rules come from data.js, so they never go out of step.
import { site, stays } from './data.js';

const home = stays[0];
const rule = (name) => {
  const r = home.rules.find(([k]) => k === name);
  if (!r) throw new Error(`legal.js: no "${name}" rule in ${home.slug}`);
  return r[1];
};
const reach = `Write to ${site.email}, or call or WhatsApp ${site.phone}.`;

export const legalText = {
  Imprint: {
    desc: 'Who runs varnastays.com and how to reach Varna Stays in Hyderabad.',
    sections: [
      ['Who we are', [`${site.name}, furnished apartment stays in ${site.city}, Telangana, India.`]],
      ['Contact', [reach]],
      ['Pictures and text', ['The photos, words and logo on this site belong to Varna Stays. Please ask before using them.']],
      ['Map', ['Maps on this site use data from OpenStreetMap contributors.']],
    ],
  },
  Terms: {
    desc: 'Booking, cancellation, refund, check-in and house rules for a stay with Varna Stays in Hyderabad.',
    sections: [
      ['Booking', ['A request on this website is an enquiry, not a booking. Your stay is booked once we confirm the home, dates and price with you.', 'If you book through Airbnb or Booking.com, the terms shown there apply to that booking.']],
      ['Check-in and check-out', [`Check-in at ${home.name} is from ${rule('Check-in from')} and check-out is by ${rule('Check-out by')}.`]],
      ['Photo ID', [`${rule('Photo ID')}.`]],
      ['Guests', [`${home.name} is for up to ${home.guests} guests.`]],
      ['House rules', [
        `Smoking: ${rule('Smoking').toLowerCase()}.`,
        `Parties, events and shoots: ${rule('Parties, events & shoots').toLowerCase()}.`,
        `${rule('Neighbours')}.`,
        'Only the guests named in your booking may stay overnight. Please ask us before adding anyone.',
        'Please ask us before bringing a pet.',
        'No illegal activity, drugs or weapons.',
      ]],
      ['Caring for the home', ['Please treat the home as your own. Switch off the AC, lights and cooktop, and lock the door when you go out.', 'If something breaks or stops working, tell us straight away. Guests pay for damage they cause, beyond normal wear.', 'Please look after your valuables. We are not responsible for lost or stolen belongings.']],
      ['Security camera', [`${rule('Security Camera')}.`]],
      ['Cancellations and refunds', ['For direct bookings, you get a refund if you cancel at least 14 hours before check-in time. Check-in is at 12:00 pm, so that means by 10:00 pm the night before.', 'If you cancel after that, or do not arrive, there is no refund.', 'To cancel, send us a WhatsApp message. The time of your message is the time that counts.']],
      ['Questions', [reach]],
    ],
  },
  Privacy: {
    desc: 'What varnastays.com does with your details when you send an enquiry to Varna Stays.',
    sections: [
      ['When you send an enquiry', ['The forms on this site open WhatsApp with your details written into a message. Nothing reaches us until you press send there. The website itself does not keep a copy.']],
      ['What we use it for', ['We use your name, phone number, dates and message to answer you and arrange your stay.', 'We pass your enquiry to a trusted stay nearby only if you ticked the box that allows it.']],
      ['Photo ID', ['We ask for a valid government photo ID for every guest before check-in.']],
      ['Cookies and tracking', ['This site has no advertising or analytics cookies. Your browser remembers that you have seen the opening animation, until you close the tab.']],
      ['Other services', ['Messages go through WhatsApp, which has its own privacy policy. Maps load from OpenStreetMap, and our web host may keep standard server logs. These services can see your IP address.']],
      ['Your details', [`To see, correct or delete the details you sent us, ask us. ${reach}`]],
    ],
  },
};
