// ============================================================
//  यहाँ सारी डिटेल्स बदलो। बाकी फ़ाइलों को छूने की ज़रूरत नहीं।
//  (सब कुछ अभी नकली प्लेसहोल्डर है, अपनी असली जानकारी डालो)
// ============================================================
const CONFIG = {
  groom: "Samarth",
  bride: "Bride Name",
  tagline: "Together with their families",
  message:
    "With the blessings of our elders and the love of our families, we joyfully invite you to celebrate the beginning of our new journey together.",
  familyInvite:
    "Mr. & Mrs. Groom's Parents and Mr. & Mrs. Bride's Parents request the pleasure of your company at the wedding celebrations of their children.",

  // काउंटडाउन किस इवेंट तक चले (नीचे events की id)
  countdownTo: "wedding",

  // RSVP का मैसेज इस WhatsApp नंबर पर जाएगा (देश कोड के साथ, बिना + के)
  rsvpWhatsApp: "919999999999",

  // गाना: assets/music.mp3 में अपनी royalty-free फ़ाइल डालो। न डालना हो तो "" छोड़ दो।
  music: "assets/music.mp3",

  events: [
    {
      id: "haldi",
      theme: "haldi",
      name: "Haldi & Mehendi",
      date: "12 February 2027",
      time: "11:00 AM",
      start: "2027-02-12T11:00:00+05:30",
      hours: 4,
      venue: "Haveli Garden Lawn",
      address: "Main Road, Your City, State 000000",
      map: "https://www.google.com/maps/search/?api=1&query=Your+Venue+Name+Your+City",
      about: "Turmeric, henna, folk songs and lots of laughter.",
      dress: "Yellow and green",
    },
    {
      id: "wedding",
      theme: "wedding",
      name: "Wedding Ceremony",
      date: "13 February 2027",
      time: "7:00 PM",
      start: "2027-02-13T19:00:00+05:30",
      hours: 4,
      venue: "The Royal Palace Banquet",
      address: "Palace Road, Your City, State 000000",
      map: "https://www.google.com/maps/search/?api=1&query=Your+Venue+Name+Your+City",
      about: "The baraat, the pheras and the blessings of the elders.",
      dress: "Traditional, rich colours",
    },
    {
      id: "reception",
      theme: "reception",
      name: "Reception",
      date: "14 February 2027",
      time: "8:00 PM",
      start: "2027-02-14T20:00:00+05:30",
      hours: 3,
      venue: "The Royal Palace Banquet",
      address: "Palace Road, Your City, State 000000",
      map: "https://www.google.com/maps/search/?api=1&query=Your+Venue+Name+Your+City",
      about: "An evening of dinner, music and good company.",
      dress: "Formal or Indo-western",
    },
  ],

  // फ़ोटो: assets/ में फ़ोटो डालो और यहाँ नाम लिखो, जैसे "assets/photo1.webp". खाली = प्लेसहोल्डर।
  gallery: ["", "", "", "", "", ""],

  footerFamilies: "The Family Name & Family Name Families",
  thanks: "Your presence will make our day complete. Thank you for being part of our story.",

  // जो सेक्शन नहीं चाहिए उसे false कर दो
  features: {
    countdown: true,
    timeline: true,
    venue: true,
    rsvp: true,
    gallery: true,
    calendar: true,
    music: true,
  },
};
