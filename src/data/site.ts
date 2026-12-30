/**
 * MAISON AURELLE — content configuration
 * ---------------------------------------------------------------------------
 * This is a design concept. Every business detail (name, address, phone,
 * prices, team members, reviews, hours) is an explicitly labelled placeholder
 * until real salon information is supplied.
 */

export const BRAND = {
  name: "AURELLE",
  house: "Maison Aurelle",
  tagline: "Where timeless elegance meets contemporary beauty.",
  conceptNote: "Concept identity · all details are placeholders",
} as const;

/** Add the salon's real WhatsApp number in international format, e.g. "919876543210".
 *  Leaving it empty opens WhatsApp's contact picker with the request pre-filled. */
export const WHATSAPP_NUMBER = "";

/** Add a real Google Maps embed URL here to replace the map placeholder. */
export const GOOGLE_MAPS_EMBED_URL = "";

export const NAV_LINKS = [
  { label: "Maison", href: "#maison" },
  { label: "Rituals", href: "#rituals" },
  { label: "Gallery", href: "#gallery" },
  { label: "Experts", href: "#experts" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

export interface Service {
  id: string;
  num: string;
  title: string;
  shortDesc: string;
  description: string;
  price: string;
  duration: string;
  image: string;
  alt: string;
}

export const SERVICES: Service[] = [
  {
    id: "haircut-styling",
    num: "01",
    title: "Haircut & Styling",
    shortDesc: "Architectural cuts shaped to your natural movement.",
    description:
      "A considered consultation followed by a precision cut and finish. Every line is shaped around bone structure, texture and the way you actually live — never a formula, never a trend imposed.",
    price: "From ₹— · placeholder",
    duration: "60–90 min · placeholder",
    image: "/images/service-haircut.jpg",
    alt: "Precision haircut in progress with gold shears in a warm sunlit atelier",
  },
  {
    id: "hair-colouring",
    num: "02",
    title: "Hair Colouring",
    shortDesc: "Dimensional colour, painted with light and restraint.",
    description:
      "Bespoke tonal work — from whisper-soft balayage to deep, luminous gloss. Formulated to protect the integrity of the hair while creating depth that shifts gracefully with the light.",
    price: "From ₹— · placeholder",
    duration: "120–180 min · placeholder",
    image: "/images/service-colour.jpg",
    alt: "Dimensional warm chestnut and champagne hair colour in golden light",
  },
  {
    id: "hair-treatments",
    num: "03",
    title: "Hair Treatments",
    shortDesc: "Restorative rituals for strength, shine and calm.",
    description:
      "Botanical infusions, steam and slow scalp work designed to restore the hair's natural balance. A quiet pause in the chair with results that reveal themselves over the following days.",
    price: "From ₹— · placeholder",
    duration: "45–75 min · placeholder",
    image: "/images/service-treatment.jpg",
    alt: "Serene hair spa ritual with warm botanical oil and delicate steam",
  },
  {
    id: "bridal-makeup",
    num: "04",
    title: "Bridal Makeup",
    shortDesc: "Luminous, timeless artistry for your most photographed day.",
    description:
      "A private trial and an unhurried wedding-morning session. Skin-first preparation, sculpted softness and a finish that feels like you at your most radiant — refined, never heavy.",
    price: "From ₹— · placeholder",
    duration: "Trial + ceremony · placeholder",
    image: "/images/service-bridal.jpg",
    alt: "Bride in profile with luminous skin, sculpted chignon and floating ivory veil",
  },
  {
    id: "skin-treatments",
    num: "05",
    title: "Skin Treatments",
    shortDesc: "Quiet clinical luxury for a luminous complexion.",
    description:
      "Tailored facials combining gentle resurfacing, hydration and facial massage. Each ritual begins with a skin reading and ends with a calm, clear glow that needs no concealment.",
    price: "From ₹— · placeholder",
    duration: "60–90 min · placeholder",
    image: "/images/service-skin.jpg",
    alt: "Serene facial ritual with a glass serum ampoule in warm champagne light",
  },
  {
    id: "manicure-pedicure",
    num: "06",
    title: "Manicure & Pedicure",
    shortDesc: "Impeccable detail, understated and unhurried.",
    description:
      "Meticulous nail care with an emphasis on natural elegance — softly shaped cuticles, sheer tones and a hand-and-foot massage that turns a routine into a small ceremony.",
    price: "From ₹— · placeholder",
    duration: "45–75 min · placeholder",
    image: "/images/service-nails.jpg",
    alt: "Close-up of an elegant sheer nude manicure with a gold band",
  },
  {
    id: "spa-relaxation",
    num: "07",
    title: "Spa & Relaxation",
    shortDesc: "A private sanctuary to exhale completely.",
    description:
      "Warm stone, botanical oils, candlelight and unhurried bodywork in a private suite. Designed as a full sensory reset — silence, warmth and space to simply be.",
    price: "From ₹— · placeholder",
    duration: "60–120 min · placeholder",
    image: "/images/service-spa.jpg",
    alt: "Tranquil private spa suite with travertine arches, candles and steaming bowl",
  },
  {
    id: "personal-consultation",
    num: "08",
    title: "Personal Beauty Consultation",
    shortDesc: "A private conversation about your individual beauty language.",
    description:
      "One-to-one guidance on cut, colour, skin and routine. Leave with a considered personal beauty direction — a thoughtful roadmap rather than a sales pitch.",
    price: "From ₹— · placeholder",
    duration: "45 min · placeholder",
    image: "/images/about-atelier.jpg",
    alt: "Stylist working with a gold comb in a travertine atelier",
  },
];

export interface GalleryItem {
  id: string;
  image: string;
  title: string;
  category: string;
  alt: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    image: "/images/about-atelier.jpg",
    title: "The Sculpted Chignon",
    category: "Hairstyling",
    alt: "Sculpted chignon being refined with a gold comb",
  },
  {
    id: "g2",
    image: "/images/hero-salon.jpg",
    title: "Golden Hour",
    category: "Editorial Beauty",
    alt: "Woman in profile with glossy sculpted hair and silk in golden light",
  },
  {
    id: "g3",
    image: "/images/service-colour.jpg",
    title: "Dimensional Light",
    category: "Hair Transformation",
    alt: "Dimensional chestnut and champagne balayage from behind",
  },
  {
    id: "g4",
    image: "/images/service-bridal.jpg",
    title: "The Veil",
    category: "Bridal Makeup",
    alt: "Bridal portrait with luminous skin and floating ivory veil",
  },
  {
    id: "g5",
    image: "/images/salon-interior-1.jpg",
    title: "The Arches",
    category: "Salon Interior",
    alt: "Minimalist salon interior with lit travertine arches and gold bases",
  },
  {
    id: "g6",
    image: "/images/service-skin.jpg",
    title: "Luminous Skin",
    category: "Beauty Treatment",
    alt: "Facial treatment with a glass serum ampoule",
  },
  {
    id: "g7",
    image: "/images/about-detail.jpg",
    title: "Instruments of Craft",
    category: "Atelier Detail",
    alt: "Gold shears, ceramic vessel and olive branch on travertine",
  },
  {
    id: "g8",
    image: "/images/gallery-beauty.jpg",
    title: "Sunlit Portrait",
    category: "Editorial Beauty",
    alt: "Sunlit beauty portrait with luminous skin and soft shadow",
  },
];

export const MOTION_STRIP = [
  "/images/service-haircut.jpg",
  "/images/service-colour.jpg",
  "/images/service-treatment.jpg",
  "/images/service-bridal.jpg",
  "/images/service-skin.jpg",
  "/images/service-spa.jpg",
  "/images/hero-salon.jpg",
  "/images/about-atelier.jpg",
];

export interface Expert {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  alt: string;
}

export const EXPERTS: Expert[] = [
  {
    id: "e1",
    name: "Creative Director — Name Placeholder",
    role: "Architectural Cutting · Placeholder",
    bio: "Sample biography text. Replace with the creative director's real background, training and approach to cutting.",
    image: "/images/expert-1.jpg",
    alt: "Editorial studio portrait in warm halo lighting — placeholder portrait",
  },
  {
    id: "e2",
    name: "Senior Colourist — Name Placeholder",
    role: "Dimensional Colour · Placeholder",
    bio: "Sample biography text. Replace with the colourist's real specialisation, philosophy and professional experience.",
    image: "/images/expert-2.jpg",
    alt: "Editorial portrait of a woman in warm light — placeholder portrait",
  },
  {
    id: "e3",
    name: "Beauty & Bridal Artist — Name Placeholder",
    role: "Bridal & Skin Artistry · Placeholder",
    bio: "Sample biography text. Replace with the artist's real credits and approach to bridal and skin work.",
    image: "/images/expert-3.jpg",
    alt: "Editorial portrait of a man in dappled warm light — placeholder portrait",
  },
];

export const EXPERIENCE_STAGES = [
  {
    num: "01",
    eyebrow: "The Arrival",
    title: "A slower kind of entrance.",
    copy: "Warm light, travertine, and the unhurried sense that the outside world has been left at the door.",
    image: "/images/salon-interior-1.jpg",
    alt: "Sunlit travertine arches and styling chairs in the salon",
  },
  {
    num: "02",
    eyebrow: "The Ritual",
    title: "Attention, made tangible.",
    copy: "Every appointment begins with listening — a conversation about texture, tone and the way you wish to feel.",
    image: "/images/about-atelier.jpg",
    alt: "A stylist shaping a sculpted chignon with a fine gold comb",
  },
  {
    num: "03",
    eyebrow: "The Stillness",
    title: "A sanctuary to exhale.",
    copy: "Private suites, botanical warmth and the quiet luxury of time that is entirely your own.",
    image: "/images/service-spa.jpg",
    alt: "Private spa suite with candles, linen and warm stone",
  },
];

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  service: string;
  rating: number;
}

/** Clearly identified sample placeholders — replace with genuine client reviews. */
export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    quote:
      "Sample placeholder quote. A genuine client review will appear here once provided — describing the atmosphere, the consultation and the result.",
    author: "Client Name — Placeholder",
    service: "Sample · Haircut & Styling",
    rating: 5,
  },
  {
    id: "t2",
    quote:
      "Sample placeholder quote. Replace this text with an authentic testimonial from a real guest, including their own words and permission to publish.",
    author: "Client Name — Placeholder",
    service: "Sample · Bridal Makeup",
    rating: 5,
  },
  {
    id: "t3",
    quote:
      "Sample placeholder quote. No customer feedback has been fabricated for this concept site; this space is reserved for verified reviews.",
    author: "Client Name — Placeholder",
    service: "Sample · Spa & Relaxation",
    rating: 5,
  },
];

export const BOOKING_STYLISTS = [
  { id: "any", name: "No preference", note: "First available specialist" },
  { id: "s1", name: "Specialist 01 — Placeholder", note: "Cutting & styling" },
  { id: "s2", name: "Specialist 02 — Placeholder", note: "Colour & treatments" },
  { id: "s3", name: "Specialist 03 — Placeholder", note: "Bridal & skin" },
];

export const TIME_SLOTS = [
  "10:00",
  "11:30",
  "13:00",
  "14:30",
  "16:00",
  "17:30",
  "19:00",
  "20:00",
];

export const CONTACT = {
  address: "[Address placeholder — add your studio's full street address]",
  phone: "[Phone placeholder — add your booking number]",
  hours: [
    ["Tuesday – Friday", "[10:00 – 20:00 · placeholder]"],
    ["Saturday", "[09:00 – 21:00 · placeholder]"],
    ["Sunday", "[11:00 – 18:00 · placeholder]"],
    ["Monday", "[Closed · placeholder]"],
  ] as [string, string][],
  instagram: "[@yourstudio · placeholder]",
  whatsapp: "[WhatsApp number placeholder]",
} as const;
