const T = 'https://luminaaesthetics.com/en/treatment';
export const BOOK = 'https://luminaaesthetics.zenoti.com/webstoreNew';
export const WA = 'https://wa.me/6281228888837';
export const MAP = 'https://www.google.com/maps/search/?api=1&query=Lumina%20Aesthetics%20Clinic%20Jl.%20Dewi%20Sri%20No.88E%20Legian%20Bali';
export const wa = (text: string) => `${WA}?text=${encodeURIComponent(text)}`;

export const NAV = [
  ['clinic', 'Clinic'],
  ['depth', 'How It Works'],
  ['treatments', 'Treatments'],
  ['stories', 'Testimonials'],
] as const;

export const DEPTH = [
  {
    name: 'Laser',
    layer: 'Epidermis',
    text: 'Light works at the surface, encouraging new collagen and helping shed old skin cells for better tone and texture.',
    price: 'Rejuvenation, CO2 fractional, tattoo and hair removal',
    href: `${T}/laser/`,
  },
  {
    name: 'Skin Boosters',
    layer: 'Dermis',
    text: 'Microinjections that support hydration, texture and the skin’s own structure, without changing shape.',
    price: 'Rejuran, Profhilo, Nucleofill, Sculptra and more',
    href: `${T}/face-treatment/skin-booster/`,
  },
  {
    name: 'Dermal Fillers',
    layer: 'Beneath the skin',
    text: 'Injectable gels that add volume where it has been lost, or smooth lines in the face.',
    price: 'From IDR 3,500,000 for 1 mL',
    href: `${T}/face-treatment/dermal-fillers/`,
  },
  {
    name: 'HIFU',
    layer: 'Deeper support tissue',
    text: 'Focused ultrasound, passed over the face or neck by a trained doctor. No incisions are made.',
    price: 'From IDR 3,000,000',
    href: `${T}/face-treatment/hifu/`,
  },
  {
    name: 'Botox',
    layer: 'Muscle',
    text: 'Placed into the specific muscle that creates a line, so the line softens along with it.',
    price: 'From IDR 65,000 per unit',
    href: `${T}/face-treatment/botox-in-bali/`,
  },
];

type Treatment = { name: string; img: string; w: number; h: number; pos: string; alt: string; text: string; links: [string, string][] };

export const TREATMENTS: Treatment[] = [
  {
    name: 'Injectables',
    img: 'smile', w: 1100, h: 1957, pos: '50% 38%',
    alt: 'A smiling patient during a face assessment at Lumina',
    text: 'Softer lines and restored volume, planned around how your face moves.',
    links: [['Botox', `${T}/face-treatment/botox-in-bali/`], ['Dermal Fillers', `${T}/face-treatment/dermal-fillers/`], ['Lip Filler', `${T}/face-treatment/dermal-fillers/lip-filler/`], ['Thread Lift', `${T}/face-treatment/thread-lift/`], ['Body Filler', `${T}/body-filler/`]],
  },
  {
    name: 'Skin Boosters',
    img: 't-boost', w: 1100, h: 619, pos: '30% 40%',
    alt: 'A woman laughing with her hand on her cheek',
    text: 'Injectables for hydration, texture and the skin’s own collagen.',
    links: [['Rejuran', `${T}/face-treatment/skin-booster/rejuran-dna-salmon/`], ['Profhilo', `${T}/face-treatment/skin-booster/profhilo-indonesia/`], ['Sculptra', `${T}/face-treatment/skin-booster/sculptra/`], ['Nucleofill', `${T}/face-treatment/skin-booster/nucleofill/`], ['Juvelook', `${T}/face-treatment/skin-booster/juvelook/`]],
  },
  {
    name: 'HIFU & Energy',
    img: 't-hifu', w: 1000, h: 1000, pos: '50% 45%',
    alt: 'An Ultraformer handpiece passed over a patient’s cheek',
    text: 'Ultrasound and radiofrequency devices, with no incisions.',
    links: [['HIFU', `${T}/face-treatment/hifu/`], ['Exilis Ultra 360', `${T}/face-treatment/exilis-ultra-360/`], ['Sylfirm X', `${T}/face-treatment/sylfirmx/`]],
  },
  {
    name: 'Laser Center',
    img: 't-laser', w: 1000, h: 667, pos: '50% 50%',
    alt: 'A CO2 fractional laser treatment with protective goggles',
    text: 'For wrinkles, uneven tone, acne, scarring and unwanted hair.',
    links: [['Rejuvenation Laser', `${T}/laser/rejuvenation-laser/`], ['CO2 Fractional', `${T}/laser/laser-co2-fractional/`], ['Tattoo Removal', `${T}/laser/laser-tattoo-removal/`], ['IPL Hair Removal', `${T}/laser/exilite-elite/`]],
  },
  {
    name: 'Facials',
    img: 't-facial', w: 1000, h: 1000, pos: '50% 60%',
    alt: 'A therapist giving a facial at the clinic',
    text: 'Chosen with our skin team for congested, dull, dry or tired skin.',
    links: [['Clarity Oxygen', `${T}/medical-spa/facial-series/clarity-oxygen-facial/`], ['Diamond Refine', `${T}/medical-spa/facial-series/diamond-refine-facial/`], ['Microdermabrasion', `${T}/medical-spa/microdermabration/`], ['All Facials', `${T}/medical-spa/`]],
  },
  {
    name: 'Body & Hair',
    img: 't-body', w: 1000, h: 652, pos: '50% 50%',
    alt: 'A woman measuring her waist',
    text: 'Non-surgical contouring and hair restoration over a course of sessions.',
    links: [['Cryolipolysis', `${T}/body-treatment-procedure/cryolipolysis/`], ['Vanquish', `${T}/body-treatment-procedure/vanquish/`], ['Unison', `${T}/body-treatment-procedure/unison/`], ['Hair Restoration', `${T}/body-treatment-procedure/hair-loss-therapy/`]],
  },
  {
    name: 'Wellness & Spa',
    img: 't-spa', w: 1000, h: 646, pos: '40% 60%',
    alt: 'A woman relaxing during a massage with frangipani flowers',
    text: 'Massage, IV drips and private health consultations under one roof.',
    links: [['Spa & Massage', `${T}/spa/`], ['IV Drips', `${T}/health-wellness/iv-fluids-treatments/`], ['Men’s Clinic', `${T}/health-wellness/mens-clinic/`], ['Gynaecology', `${T}/gynaecology/`]],
  },
  {
    name: 'Dental Center',
    img: 't-dental', w: 1100, h: 1649, pos: '50% 78%',
    alt: 'Close view of a bright, natural smile',
    text: 'Dental care in the same clinic as your face and skin treatments.',
    links: [['Dental Care', `${T}/dental-center/`]],
  },
];

export const STORIES = [
  { name: 'Sally Koeswanto', img: 'sally', quote: 'The treatment is very comfortable, the therapist is friendly and skillful, the place is very clean and hygienic.', about: 'Exilis body contouring' },
  { name: 'Mary Ann', img: 'maryann', quote: 'The facilities are really good, clean environment, great customer service … I really enjoyed it and I hope you will as well.', about: 'Clinic visit' },
  { name: 'Marcella Zalianty', img: 'marcella', quote: 'I’m happy because the environment is clean. … I had face treatments and I’m happy with the result.', about: 'Face treatments' },
  { name: 'Ratna Galih', img: 'ratna', quote: 'I love the hospitality provided by the Lumina Aesthetics’ staff.', about: 'Colon hydrotherapy' },
  { name: 'Maria Selena', img: 'maria', quote: 'I just had Exilis treatment for my face. … I’d say the result will be visible after 3\u2060-\u20604 treatments.', about: 'Exilis for the face' },
];
