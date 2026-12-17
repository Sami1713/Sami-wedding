// ============================================================
//  यहाँ सारी डिटेल्स बदलो। बाकी फ़ाइलों को छूने की ज़रूरत नहीं।
//  (सब कुछ अभी नकली प्लेसहोल्डर है, अपनी असली जानकारी डालो)
// ============================================================
const CONFIG = {
  groom: "Samarth",
  bride: "Srishti",
  tagline: "Together with their families",
  message:
    "With the blessings of our elders and the love of our families, we joyfully invite you to celebrate the beginning of our new journey together.",
  familyInvite:
    "Mr. & Mrs. Mahendra and Asha Sen and Mr. & Mrs. Naveen and Mamta Sen request the pleasure of your company at the wedding celebrations of their children.",

  // काउंटडाउन किस इवेंट तक चले (नीचे events की id)
  countdownTo: "wedding",

  // RSVP का मैसेज इस WhatsApp नंबर पर जाएगा (देश कोड के साथ, बिना + के)
  rsvpWhatsApp: "+918528891377",

  // गाना: assets/music.mp3 में अपनी royalty-free फ़ाइल डालो। न डालना हो तो "" छोड़ दो।
  music: "assets/music.mp3",

  events: [   {
      id: "haldi",
      theme: "haldi",
      name: "Haldi",
      date: "10 February 2027",
      time: "12:00 PM",
      start: "2027-02-10T12:00:00+05:30",
      hours: 3,
      venue: "Om Shanti Nagar, Jhansi",
      address: "Near Kali Mandir, Jhansi, Uttar Pradesh 284002",
      map: "https://maps.app.goo.gl/ATGgpCbkwCuTTAZ87?g_st=ic",
      about: "Turmeric, music and lots of laughter.",
      dress: "Yellow",
    },
    {
      id: "mehendi",
      theme: "mehendi",
      name: "Mehendi",
      date: "10 February 2027",
      time: "7:00 PM",
      start: "2027-02-10T19:00:00+05:30",
      hours: 4,
      venue: "Om Shanti Nagar, Jhansi",
      address: "Near Kali Mandir, Jhansi, Uttar Pradesh 284002",
      map: "https://maps.app.goo.gl/ATGgpCbkwCuTTAZ87?g_st=ic",
      about: "Henna, folk songs and an evening of dance.",
      dress: "Green",
    },
    {
      id: "wedding",
      theme: "wedding",
      name: "Wedding Ceremony",
      date: "11 February 2027",
      time: "12:00 PM",
      start: "2027-02-11T19:00:00+05:30",
      hours: 4,
      venue: "Orchha River Stone Resort",
      address: "Near Sataar river, Orchha, Madhya Pradesh 472246",
      map: "https://maps.app.goo.gl/1hs6hVGkBRFydqsV8?g_st=ic",
      about: "The baraat, the pheras and the blessings of the elders.",
      dress: "Traditional, rich colours",
    },
    {
      id: "reception",
      theme: "reception",
      name: "Reception",
      date: "11 February 2027",
      time: "7:00 PM",
      start: "2027-02-11T20:00:00+05:30",
      hours: 3,
      venue: "Orchha River Stone Resort",
      address: "Near Sataar river, Orchha, Madhya Pradesh 472246",
      map: "https://maps.app.goo.gl/1hs6hVGkBRFydqsV8?g_st=ic",
      about: "An evening of dinner, music and good company.",
      dress: "Formal or Indo-western",
    },
  ],

  // फ़ोटो: assets/ में फ़ोटो डालो और यहाँ नाम लिखो, जैसे "assets/photo1.webp". खाली = प्लेसहोल्डर।
  gallery: ["", "", "", "", "", ""],

  footerFamilies: "With Best Wishes From Both Sen Families",
  thanks: "Your presence will make our day complete. Thank you for being part of our story.",

  // जो सेक्शन नहीं चाहिए उसे false कर दो
  features: {
    countdown: true,
    timeline: true,
    venue: true,
    rsvp: true,
    gallery: false,
    calendar: true,
    music: true,
  },
};
