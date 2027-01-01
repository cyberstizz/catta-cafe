// Everything that is specific to this cafe, apart from the menu (menu.js).

export const CAFE = {
  // Set to false when the owner approves the site.
  showConceptBar: true,

  // Shows "Order pickup" on the home page. false goes back to "Call ahead".
  onlineOrdering: true,

  phone: '(347) 987-3040',
  phoneLink: 'tel:+13479873040',
  street: '69-40 Myrtle Avenue',
  city: 'Glendale, NY 11385',
  doorNumber: '69·40',
  directions:
    'https://www.google.com/maps/dir/?api=1&destination=Catta+Cafe+69-40+Myrtle+Ave+Glendale+NY+11385',
  instagram: 'https://www.instagram.com/cattacafeny',
  instagramName: '@cattacafeny',

  timeZone: 'America/New_York',
  // Sunday first. 24-hour clock: [opens, closes]. null means closed that day.
  hours: [
    [7, 20], // Sunday
    null, // Monday
    [7, 20], // Tuesday
    [7, 20], // Wednesday
    [7, 20], // Thursday
    [7, 20], // Friday
    [7, 20], // Saturday
  ],

  reviews: {
    score: '4.8',
    count: 'from 86 Google reviews',
    quote: 'They have great pastries, lattes, and the French toast was amazing.',
    by: 'Norm Heger, Google review',
  },
}
