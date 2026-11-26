/* =====================================================================
   SITE CONTENT — edit this file to update the website.
   No coding knowledge needed: change the text between the quotes,
   save, and refresh the page.

   PHOTOS
   - Put photos in  assets/img/gallery/  (or pets/, products/)
   - Then set  src: 'assets/img/gallery/your-photo.jpg'  on an item.
   - Items with an empty src show an elegant placeholder until a photo
     is added, so the layout always looks finished.
   ===================================================================== */

window.SITE = {
  brand: 'Samuels Glam',
  petBrand: 'Sam’s Pet World',
  // International format, digits only, no "+" (e.g. 2348012345678)
  whatsapp: '2340000000000',
  phone: '+234 000 000 0000',
  email: 'hello@samuelsglam.com',
  instagramGlam: 'https://instagram.com/samuels_glam',
  instagramPets: 'https://instagram.com/samspetworld',
  tiktok: 'https://tiktok.com/@samuels_glam',
  address: 'Lekki Phase 1, Lagos, Nigeria',
  mapQuery: 'Lekki Phase 1, Lagos',
  hours: [
    ['Monday – Friday', '9:00am – 7:00pm'],
    ['Saturday', '7:00am – 8:00pm'],
    ['Sunday', 'Bridal bookings only']
  ],
  depositPercent: 30,        // deposit required to secure a booking
  homeServiceFee: 15000,     // added when the artist travels to the client
  extraFaceFee: 0.8          // each extra person costs 80% of the base price
};

/* ---------------------------------------------------------------------
   SERVICES (used on the Glam page, Pet World page and booking form)
   division: 'glam' or 'pets'
   --------------------------------------------------------------------- */
window.SERVICES = [
  { id: 'bridal', division: 'glam', name: 'Bridal Glam', price: 150000, duration: 180,
    blurb: 'Your wedding-day face, planned with you and built to last from vows to last dance.',
    includes: ['Pre-wedding consultation', 'Skin prep & lashes', 'Touch-up kit', 'Artist on standby for 2 hrs'] },
  { id: 'trad', division: 'glam', name: 'Traditional Bride', price: 120000, duration: 150,
    blurb: 'Rich, radiant looks for engagement and traditional ceremonies.',
    includes: ['Gele styling', 'Lashes', 'Colour-matched to your attire'] },
  { id: 'occasion', division: 'glam', name: 'Occasion Glam', price: 45000, duration: 75,
    blurb: 'Birthdays, owambe, dinners and red carpets — soft or full glam.',
    includes: ['Lashes', 'Setting for long wear'] },
  { id: 'editorial', division: 'glam', name: 'Editorial & Shoots', price: 80000, duration: 120,
    blurb: 'Camera-ready looks for brands, creators and photographers.',
    includes: ['Look development', 'On-set touch-ups', 'Up to 2 looks'] },
  { id: 'gele', division: 'glam', name: 'Gele & Hijab Styling', price: 25000, duration: 40,
    blurb: 'Neat, secure and sculpted styling to crown your look.',
    includes: ['Pins & finishing'] },
  { id: 'lesson', division: 'glam', name: 'Private Makeup Lesson', price: 60000, duration: 120,
    blurb: 'One-to-one: learn your face, your tools and a routine you can repeat.',
    includes: ['Product list', 'Step-by-step face chart'] },
  { id: 'groom', division: 'pets', name: 'Pet Grooming', price: 20000, duration: 90,
    blurb: 'Bath, blow-dry, nail trim, ear clean and a tidy-up cut.',
    includes: ['Gentle shampoo', 'Nail & ear care', 'Bandana finish'] },
  { id: 'visit', division: 'pets', name: 'Meet a Puppy', price: 0, duration: 30,
    blurb: 'Visit our kennel to meet available puppies and their parents.',
    includes: ['Free visit', 'Care advice', 'No obligation'] }
];

/* Bridal packages shown on the Glam page */
window.PACKAGES = [
  { name: 'Essential', price: 150000, items: ['Bridal makeup (wedding day)', 'Lashes & skin prep', 'Touch-up kit'] },
  { name: 'Signature', price: 280000, featured: true,
    items: ['Trial session', 'Traditional + white wedding looks', 'Gele styling', 'Artist on standby 4 hrs'] },
  { name: 'Royal', price: 450000,
    items: ['Everything in Signature', 'Bride + 3 bridesmaids', 'Mother of the bride', 'Full-day coverage'] }
];

/* ---------------------------------------------------------------------
   GALLERY — the owner's past work.
   cat: bridal | traditional | occasion | editorial | gele | pets
   Add as many as you like. Newest first looks best.
   Optional:  before: 'assets/img/gallery/x-before.jpg'  enables a
   before/after slider in the lightbox.
   --------------------------------------------------------------------- */
window.GALLERY = [
  { src: '', cat: 'bridal',      title: 'Soft bronze bride',        note: 'White wedding · Eko Hotel' },
  { src: '', cat: 'traditional', title: 'Coral & gold engagement',  note: 'Traditional · Ikoyi' },
  { src: '', cat: 'editorial',   title: 'Monochrome editorial',     note: 'Studio shoot' },
  { src: '', cat: 'occasion',    title: 'Birthday full glam',       note: '30th birthday' },
  { src: '', cat: 'gele',        title: 'Sculpted aso-oke gele',    note: 'Owambe · Lekki' },
  { src: '', cat: 'pets',        title: 'Golden Retriever litter',  note: 'Went home happy' },
  { src: '', cat: 'bridal',      title: 'Dewy minimal bride',       note: 'Court wedding' },
  { src: '', cat: 'editorial',   title: 'Brand campaign',           note: 'Skincare launch' },
  { src: '', cat: 'pets',        title: 'Pomeranian after groom',   note: 'Grooming session' },
  { src: '', cat: 'traditional', title: 'Igbo bride, red & gold',   note: 'Traditional · Enugu' },
  { src: '', cat: 'occasion',    title: 'Soft glam dinner look',    note: 'Anniversary dinner' },
  { src: '', cat: 'gele',        title: 'Bridal party geles',       note: '6 geles in 90 mins' }
];

/* ---------------------------------------------------------------------
   PETS FOR SALE
   status: 'available' | 'reserved' | 'sold'
   --------------------------------------------------------------------- */
window.PETS = [
  { id: 'p1', name: 'Golden Retriever', type: 'Dog', sex: 'Male', age: '8 weeks', price: 450000, status: 'available', src: '',
    temperament: 'Gentle, eager to please, great with children.', vaccines: ['DHPPi (1st)', 'Deworming ×3'] },
  { id: 'p2', name: 'Siberian Husky', type: 'Dog', sex: 'Female', age: '10 weeks', price: 600000, status: 'available', src: '',
    temperament: 'Playful and vocal; needs daily exercise.', vaccines: ['DHPPi (1st & 2nd)', 'Deworming ×3'] },
  { id: 'p3', name: 'German Shepherd', type: 'Dog', sex: 'Male', age: '9 weeks', price: 400000, status: 'reserved', src: '',
    temperament: 'Loyal, intelligent, a natural guardian.', vaccines: ['DHPPi (1st)', 'Deworming ×3'] },
  { id: 'p4', name: 'Toy Poodle', type: 'Dog', sex: 'Female', age: '8 weeks', price: 550000, status: 'available', src: '',
    temperament: 'Smart, affectionate, low-shedding coat.', vaccines: ['DHPPi (1st)', 'Deworming ×2'] },
  { id: 'p5', name: 'French Bulldog', type: 'Dog', sex: 'Male', age: '12 weeks', price: 750000, status: 'available', src: '',
    temperament: 'Easy-going apartment companion.', vaccines: ['DHPPi (1st & 2nd)', 'Rabies', 'Deworming ×3'] },
  { id: 'p6', name: 'Pomeranian', type: 'Dog', sex: 'Female', age: '9 weeks', price: 500000, status: 'available', src: '',
    temperament: 'Bold, fluffy and full of personality.', vaccines: ['DHPPi (1st)', 'Deworming ×3'] },
  { id: 'p7', name: 'Persian Kitten', type: 'Cat', sex: 'Female', age: '10 weeks', price: 300000, status: 'available', src: '',
    temperament: 'Calm and cuddly; loves quiet homes.', vaccines: ['FVRCP (1st)', 'Deworming ×2'] },
  { id: 'p8', name: 'Holland Lop Rabbit', type: 'Small pet', sex: 'Male', age: '7 weeks', price: 60000, status: 'sold', src: '',
    temperament: 'Curious, gentle, litter-trainable.', vaccines: ['Health-checked'] }
];

/* ---------------------------------------------------------------------
   SHOP PRODUCTS
   cat: 'Pet essentials' | 'Beauty'
   --------------------------------------------------------------------- */
window.PRODUCTS = [
  { id: 'a1', cat: 'Pet essentials', name: 'Premium puppy food, 5kg', price: 38000, src: '', icon: 'bowl', best: true },
  { id: 'a2', cat: 'Pet essentials', name: 'Orthopedic pet bed', price: 45000, src: '', icon: 'bed' },
  { id: 'a3', cat: 'Pet essentials', name: 'Chew toy set', price: 9500, src: '', icon: 'bone' },
  { id: 'a4', cat: 'Pet essentials', name: 'Leather leash & collar', price: 15000, src: '', icon: 'leash' },
  { id: 'a5', cat: 'Pet essentials', name: 'Travel crate, medium', price: 60000, src: '', icon: 'crate' },
  { id: 'a6', cat: 'Pet essentials', name: 'Grooming kit', price: 22000, src: '', icon: 'comb', best: true },
  { id: 'b1', cat: 'Beauty', name: 'Velvet matte lipstick', price: 12000, src: '', icon: 'lipstick', best: true },
  { id: 'b2', cat: 'Beauty', name: 'Glow skin foundation', price: 24000, src: '', icon: 'bottle' },
  { id: 'b3', cat: 'Beauty', name: 'Eyeshadow palette, 18 shades', price: 28000, src: '', icon: 'palette', best: true },
  { id: 'b4', cat: 'Beauty', name: 'Long-wear setting spray', price: 14000, src: '', icon: 'spray' },
  { id: 'b5', cat: 'Beauty', name: 'Pro brush set, 12 pcs', price: 32000, src: '', icon: 'brush' },
  { id: 'b6', cat: 'Beauty', name: 'Lash & gloss duo', price: 16000, src: '', icon: 'lash' }
];

/* Delivery zones used at checkout */
window.DELIVERY = [
  ['Lagos Island (Lekki, VI, Ikoyi, Ajah)', 3000],
  ['Lagos Mainland', 4500],
  ['Outside Lagos (interstate courier)', 8000],
  ['Pick up from studio', 0]
];

window.TESTIMONIALS = [
  { who: 'Adaeze O.', what: 'Bride, Signature package', text: 'I cried twice and my makeup did not move. Everyone kept asking who my artist was. Calm, early and so professional.' },
  { who: 'Tolu & Femi', what: 'Golden Retriever family', text: 'Bisi came home healthy with her health card, food and a starter kit. Sam still checks in on her every few weeks.' },
  { who: 'Mariam K.', what: 'Gele & occasion glam', text: 'Six geles for the whole family in under two hours, and every single one stayed put all night.' },
  { who: 'Studio Nine', what: 'Editorial client', text: 'Prepared, quick on set and the skin looked real on camera. We book Samuels Glam for every campaign now.' }
];

window.FAQS = [
  ['How do I secure my booking date?', 'Choose your service and date in the booking form. We confirm availability on WhatsApp and your date is held once the 30% deposit is paid. The balance is due on the day.'],
  ['Do you travel for home service and destination weddings?', 'Yes. Home service within Lagos carries a travel fee shown at booking. For weddings outside Lagos we quote transport and accommodation separately.'],
  ['Can I reschedule or cancel?', 'You can reschedule once, free of charge, with at least 7 days’ notice. Deposits are non-refundable but can be moved to a new date within 6 months.'],
  ['Are your puppies vaccinated?', 'Every puppy is vet-checked, dewormed and vaccinated for its age, and goes home with a health card and a vaccination schedule.'],
  ['Do you deliver pets outside Lagos?', 'Yes, with a trusted pet courier. We share updates during the trip and the puppy travels with food, water and its documents.'],
  ['What payment methods do you accept?', 'Bank transfer, card and USSD. Pay on delivery is available for shop orders within Lagos.']
];
