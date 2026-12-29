import {
  DEFAULT_STUDIO_EMAIL,
  DEFAULT_STUDIO_WHATSAPP,
  normalizeWhatsAppNumber,
  sanitizeText,
} from '../utils/estimatePipeline';

const configuredWhatsAppDigits = normalizeWhatsAppNumber(
  import.meta.env?.VITE_OPTION2_WHATSAPP_NUMBER || DEFAULT_STUDIO_WHATSAPP
);
const configuredStudioEmail =
  sanitizeText(import.meta.env?.VITE_OPTION2_EMAIL || '') || DEFAULT_STUDIO_EMAIL;

/**
 * Editorial content, service scopes, portfolio projects, FAQs, legal copy,
 * and inquiry form configuration for Lumiasia Option 2 (Based in Rajkot).
 */

export const OPTION2_BRAND = {
  name: 'Lumiasia',
  tagline: 'Homes, kitchens, and custom woodwork designed and built by one team.',
  location: 'Rajkot, Gujarat',
  mapHref: '',
  email: configuredStudioEmail,
  phone: '',
  phoneHref: '',
  whatsappNumber: configuredWhatsAppDigits,
  whatsappHref: '',
  instagramHref: '',
  hours: 'Mon – Sat · 10:00 – 19:00 IST',
  studioNote: 'Lumiasia Interiors · Rajkot',
};

export const OPTION2_NAV_LINKS = [
  { id: 'services', label: 'What We Do', href: '#services' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'why-us', label: 'Why Us', href: '#why-us' },
  { id: 'reviews', label: 'Stories', href: '#reviews' },
];

export const OPTION2_HERO = {
  eyebrow: 'Architecture & Custom Interiors',
  title: 'The details make a home.',
  lead:
    'We design and build custom homes, kitchens, and woodwork—planned clearly and finished cleanly under one roof.',
  ctaLabel: 'Get quotation',
  ctaHref: '#estimate',
  location: 'Based in Rajkot',
  image: '/option2/hero-living-salon.png',
  imageAlt:
    'Sunlit modern living room with walnut ceiling beams, stone fireplace, and warm natural light',
  scrollTarget: '#projects',
  scrollAriaLabel: 'Scroll to selected projects',
  captions: [
    { label: 'Team', value: 'Architects & Woodworkers Together' },
    { label: 'Focus', value: 'Only 8 Homes Taken On Each Year' },
    { label: 'Promise', value: 'Clean Drawings Before Work Starts' },
  ],
};

export const OPTION2_SERVICES = [
  {
    id: 'architectural-design',
    selectValue: 'architectural-design',
    iconKey: 'architectural-design',
    number: '01',
    title: 'Home Architecture',
    description:
      'Custom villas and ground-up homes planned around natural daylight, cross-breeze, and calm proportions.',
    previewImage: '/projects/exterior-1-final.png',
    previewNote: 'Full site layout, 3D views, and climate-ready residential designs.',
  },
  {
    id: 'interior-architecture',
    selectValue: 'interior-architecture',
    iconKey: 'interior-architecture',
    number: '02',
    title: 'Interior Design',
    description:
      'Room layouts, warm lighting, stone floors, and smooth wall-to-ceiling lines planned before site work begins.',
    previewImage: '/projects/interior-1-final.png',
    previewNote: 'Floor plans, lighting layouts, stone selection, and room flow.',
  },
  {
    id: 'turnkey-execution',
    selectValue: 'turnkey-execution',
    iconKey: 'turnkey-execution',
    number: '03',
    title: 'Full Build',
    description:
      'One team managing civil work, plumbing, stone, and site finishes with clear milestone dates and open pricing.',
    previewImage: '/projects/exterior-2-final.png',
    previewNote: 'One contract, weekly photo updates, and zero contractor finger-pointing.',
  },
];

export const OPTION2_CONSULTATION = {
  title: 'Start with a simple walk-through of your plans.',
  description:
    'Share your floor plan, plot size, or handover date. Within 48 hours, our studio team looks over your space and replies with clear next steps, a rough timeline, and an honest budget range.',
  ctaLabel: 'Talk to us',
  ctaHref: '#estimate',
  image: '/option2/consultation-craft.png',
  imageAlt:
    'Craftsperson reviewing walnut joinery samples, brass handles, and architectural drawings on a stone table',
  caption: 'Real wood and stone sample boards prepared for you before site work begins.',
};

export const OPTION2_PROCESS = {
  title: 'Three clear steps from first sketch to keys in hand.',
  subtitle:
    'You always know what comes next, what it costs, and when each room will be finished.',
  steps: [
    {
      number: '01',
      duration: 'Weeks 1 – 2',
      title: 'Walk & Plan',
      description:
        'We visit your site or study your floor plan, check natural light, and share room layouts with real wood and stone samples.',
      deliverable: 'You get: Room Layouts & Rough Cost Range',
    },
    {
      number: '02',
      duration: 'Weeks 3 – 8',
      title: 'Drawings & Samples',
      description:
        'We draw every wall, cabinet, light point, and stone joint in detail and make a full-size sample corner for you to approve.',
      deliverable: 'You get: Final Build Drawings & Sample Approval',
    },
    {
      number: '03',
      duration: 'Months 3 – 6',
      title: 'Build & Handover',
      description:
        'Woodwork is built in our clean workshop while site teams prep the rooms, keeping dust low and sending weekly photo updates.',
      deliverable: 'You get: Finished Home & Complete Care Guide',
    },
  ],
};

export const OPTION2_FEATURE_BANNER = {
  title: 'Stone, wood, and brass made to fit together.',
  description:
    'Clean edges, hidden doors, and custom cabinets built as one calm space.',
  image: '/option2/feature-kitchen-pavilion.png',
  imageAlt:
    'Open kitchen and dining room with dark wood cabinets, marble island, and warm ceiling light',
  materialNotes: [
    {
      label: 'Natural Timber',
      detail: 'Kiln-dried walnut and white oak finished matte to age gracefully.',
    },
    {
      label: 'Honed Stone',
      detail: 'Travertine and dark veined marble cut with crisp mitered edges.',
    },
    {
      label: 'Brushed Metal',
      detail: 'Solid brass pulls and coastal-grade bronze frames built for daily use.',
    },
  ],
};

export const OPTION2_PROJECTS = [
  {
    id: 'karnavati-heights',
    number: '01',
    title: 'Karnavati Heights',
    subtitle: 'Simple, uncluttered BHK apartment interior with stretch-ceiling lighting and warm veneers',
    categoryId: 'interior-architecture',
    categoryLabel: 'Interior Design',
    year: '2024',
    location: 'Mota Mova, Kalavad Road, Rajkot',
    area: '2,300 sq ft',
    image: '/option2/projects/karnavati-heights/01-dining-stretch-ceiling.png',
    imageAlt:
      'Karnavati Heights apartment dining space with custom stretch-ceiling lighting, warm wood wall paneling, and understated dining furniture',
    gallery: [
      {
        src: '/option2/projects/karnavati-heights/01-dining-stretch-ceiling.png',
        alt: 'Dining room with recessed stretch-ceiling lighting, warm wood wall paneling, and understated dining table',
      },
      {
        src: '/option2/projects/karnavati-heights/02-dining-ceiling-view.png',
        alt: 'Wide ceiling view showing the framed stretch-ceiling panel and perimeter linear lighting',
      },
      {
        src: '/option2/projects/karnavati-heights/03-kitchen-linear-ceiling.png',
        alt: 'Kitchen ceiling with clean linear lighting and two-tone glass-laminate upper cabinets',
      },
      {
        src: '/option2/projects/karnavati-heights/04-kitchen-appliances-cabinetry.png',
        alt: 'Kitchen tall cabinetry in white glass laminate with built-in oven, microwave, and Corian countertop',
      },
      {
        src: '/option2/projects/karnavati-heights/05-kitchen-tall-units.png',
        alt: 'Seamless white glass-laminate tall kitchen units with copper-toned trims and integrated appliances',
      },
      {
        src: '/option2/projects/karnavati-heights/06-bedroom-wood-wardrobe.png',
        alt: 'Bedroom with dark-framed wood veneer wardrobe, full-height drapes, and recessed cove lighting',
      },
      {
        src: '/option2/projects/karnavati-heights/07-bedroom-curtain-cove.png',
        alt: 'Bedroom ceiling detail with warm linear profile lights and soft curtain pelmet illumination',
      },
      {
        src: '/option2/projects/karnavati-heights/08-bedroom-textured-headboard.png',
        alt: 'Bedroom featuring a dark textured headboard wall, indirect backlighting, and floor-to-ceiling pleated curtains',
      },
      {
        src: '/option2/projects/karnavati-heights/09-bedroom-feature-wall.png',
        alt: 'Textured dark headboard feature panel framed in wood veneer with recessed spotlights',
      },
      {
        src: '/option2/projects/karnavati-heights/10-bedroom-feature-wall-detail.png',
        alt: 'Bedroom veneer feature frame with warm top-and-bottom cove lighting and floating ledge',
      },
      {
        src: '/option2/projects/karnavati-heights/11-bedroom-drapes-mirror.png',
        alt: 'Floor-to-ceiling pleated bedroom drapes paired with a clean wall mirror and linear ceiling lighting',
      },
      {
        src: '/option2/projects/karnavati-heights/12-bedroom-fluted-headboard.png',
        alt: 'Second bedroom with navy vertical-fluted headboard, subtle wall moulding panels, and wood veneer wardrobe',
      },
      {
        src: '/option2/projects/karnavati-heights/13-bedroom-headboard-closeup.png',
        alt: 'Centered view of the navy fluted upholstered headboard and framed pastel wall panels',
      },
      {
        src: '/option2/projects/karnavati-heights/14-bedroom-headboard-detail.png',
        alt: 'Close-up of the navy vertical-fluted headboard under soft recessed niche lighting',
      },
      {
        src: '/option2/projects/karnavati-heights/15-wardrobe-sliding-glass.png',
        alt: 'Sliding wardrobe combining full-height mirror and lacquered glass panels under linear ceiling lights',
      },
      {
        src: '/option2/projects/karnavati-heights/16-wardrobe-glass-detail.png',
        alt: 'Front view of the black-framed sliding glass and mirror wardrobe',
      },
    ],
    description:
      'A 2,300 sq ft BHK apartment interior designed to feel calm, open, and refined without unnecessary over-furnishing—combining custom stretch-ceiling illumination with Corian countertops, select wood veneers, and glass-laminate kitchen cabinetry.',
    highlights: [
      'Custom recessed stretch-ceiling lighting framed in warm veneer',
      'Select wood veneers paired with clean, uncluttered room layouts',
      'Corian countertops and sleek glass-laminate kitchen cabinets',
    ],
  },
  {
    id: 'siddhi-gold',
    number: '02',
    title: 'Siddhi Gold',
    subtitle:
      'Smartly planned 3 BHK full-build home with wood laminates, glass profiles, and cushioned finishes',
    categoryId: 'turnkey-execution',
    categoryLabel: 'Full Build',
    year: '2022',
    location: 'Ambika Township, Jivraj Park, Rajkot',
    area: '1,100 sq ft',
    image: '/option2/projects/siddhi-gold/01-living-room-overview.png',
    imageAlt:
      'Siddhi Gold 3 BHK living room with wood-laminate ceiling rafters, linear lights, backlit glass-profile TV console, and cushioned sofa',
    gallery: [
      {
        src: '/option2/projects/siddhi-gold/01-living-room-overview.png',
        alt: 'Open living-to-dining view with wood-laminate ceiling rafters, linear profile lights, backlit glass-profile TV console, and cushioned sofa',
      },
      {
        src: '/option2/projects/siddhi-gold/02-living-ceiling-lighting.png',
        alt: 'Living room ceiling featuring warm wood-laminate beams, recessed linear LED strips, and perimeter cove lighting',
      },
      {
        src: '/option2/projects/siddhi-gold/03-living-tv-console.png',
        alt: 'Floating TV console with warm wood-laminate top, dark glass-profile drawers, and backlit charcoal frame',
      },
      {
        src: '/option2/projects/siddhi-gold/04-living-cushioned-sofa.png',
        alt: 'Teal cushioned lounge sofa with geometric bolsters beneath an angled wood display shelf with spot lighting',
      },
      {
        src: '/option2/projects/siddhi-gold/05-living-seating-view.png',
        alt: 'Full-length cushioned sofa paired with Roman blinds, pleated drapes, and recessed cove lighting',
      },
      {
        src: '/option2/projects/siddhi-gold/06-dining-living-vista.png',
        alt: 'Dining area framed by wood-laminate portals looking toward the kitchen slat partition and wash-basin vanity',
      },
      {
        src: '/option2/projects/siddhi-gold/07-dining-slat-partition.png',
        alt: 'Vertical wood-laminate slat partition with illuminated display niches separating dining and kitchen',
      },
      {
        src: '/option2/projects/siddhi-gold/08-hallway-vanity-console.png',
        alt: 'Hallway wash-basin vanity with wood-laminate cabinetry, mirror, and louvered utility door',
      },
      {
        src: '/option2/projects/siddhi-gold/09-louvered-utility-door.png',
        alt: 'Custom wood-laminate louvered door integrated flush into the paneled wall',
      },
      {
        src: '/option2/projects/siddhi-gold/10-kitchen-glass-profiles.png',
        alt: 'Modular kitchen with white and teal glass-profile upper cabinets, navy-accented drawers, and under-cabinet lighting',
      },
      {
        src: '/option2/projects/siddhi-gold/11-kitchen-storage-wall.png',
        alt: 'Kitchen service counter with teal glass-profile overhead cabinets, crisp white laminates, and refrigerator alcove',
      },
      {
        src: '/option2/projects/siddhi-gold/12-bedroom-teal-headboard.png',
        alt: 'Bedroom with teal vertical-cushioned headboard, warm wood-laminate platform bed, floating nightstand, and Roman blind',
      },
      {
        src: '/option2/projects/siddhi-gold/13-bedroom-teal-wardrobe.png',
        alt: 'Black-framed 4-door wood-laminate wardrobe with tall brushed handles and balcony door',
      },
      {
        src: '/option2/projects/siddhi-gold/14-bedroom-charcoal-headboard.png',
        alt: 'Second bedroom with charcoal vertical-cushioned headboard, wood-laminate storage bed, and matching bedside tables',
      },
      {
        src: '/option2/projects/siddhi-gold/15-bedroom-charcoal-overview.png',
        alt: 'Corner view of the second bedroom with Roman blind, full-height curtains, and streamlined wardrobe',
      },
      {
        src: '/option2/projects/siddhi-gold/16-bedroom-charcoal-wardrobe.png',
        alt: 'Full-height 4-door wood-laminate wardrobe framed in matte black trim',
      },
      {
        src: '/option2/projects/siddhi-gold/17-passage-wardrobe-lofts.png',
        alt: 'Floor-to-ceiling wood-laminate storage wall with overhead loft cabinets and minimal metal pulls',
      },
    ],
    description:
      'At Siddhi Gold, we designed and built a complete 3 BHK home that brings together everyday comfort, generous storage, and warm style within a practical budget. Crisp wood laminates, sleek glass-profile cabinets, soft cushioned finishes, and linear ceiling lighting give this 1,100 sq ft residence a clean, welcoming feel.',
    highlights: [
      'Warm wood-grain laminates across wardrobes, wall portals, and overhead lofts',
      'Sleek glass-profile cabinets in the kitchen and backlit floating TV console',
      'Soft vertical-cushioned headboards and tailored living room seating',
    ],
  },
  {
    id: 'silver-pearl',
    number: '03',
    title: 'Silver Pearl',
    subtitle:
      'Modern full-build apartment with a natural stone artwork wall, wood flooring, and profile-glass cabinetry',
    categoryId: 'turnkey-execution',
    categoryLabel: 'Full Build',
    year: '2015',
    location: 'Amin Marg, Rajkot',
    area: '1,200 sq ft',
    image: '/option2/projects/silver-pearl/01-bedroom-led-headboard.png',
    imageAlt:
      'Silver Pearl apartment bedroom featuring a dark upholstered headboard with geometric warm LED lighting and floating wood nightstands',
    gallery: [
      {
        src: '/option2/projects/silver-pearl/01-bedroom-led-headboard.png',
        alt: 'Master bedroom with charcoal upholstered headboard, geometric warm LED inlay lighting, and floating wood nightstands',
      },
      {
        src: '/option2/projects/silver-pearl/02-living-slat-divider.png',
        alt: 'Living space with navy sectional sofa and vertical wood-slat partition with integrated display cubbies',
      },
      {
        src: '/option2/projects/silver-pearl/03-living-sectional-lounge.png',
        alt: 'Full view of the navy sectional lounge beside the wood-slat room divider and recessed ceiling lighting',
      },
      {
        src: '/option2/projects/silver-pearl/04-dining-stone-artwork-console.png',
        alt: 'Natural stone geometric wall artwork above a four-door wood-grain sideboard console beside the slat partition',
      },
      {
        src: '/option2/projects/silver-pearl/05-dining-artwork-detail.png',
        alt: 'Spotlight-illuminated natural stone relief artwork paired with warm wood cabinetry',
      },
      {
        src: '/option2/projects/silver-pearl/06-main-entrance-door.png',
        alt: 'Wood-laminate main entrance door with dark vertical inlay, timber pull frame, and smart lock',
      },
      {
        src: '/option2/projects/silver-pearl/07-bedroom-profile-glass-wardrobe.png',
        alt: 'Bedroom with white profile-glass sliding wardrobe framed in warm wood, overhead lofts, and window bench',
      },
      {
        src: '/option2/projects/silver-pearl/08-bedroom-cushioned-headboard.png',
        alt: 'Second bedroom with wood flooring, two-tone horizontal cushioned headboard, and full-height dressing mirror',
      },
      {
        src: '/option2/projects/silver-pearl/09-bedroom-wood-floor-wardrobe.png',
        alt: 'Three-door sliding wood-and-white wardrobe set over warm natural wood plank flooring',
      },
      {
        src: '/option2/projects/silver-pearl/10-passage-oak-wardrobe.png',
        alt: 'Floor-to-ceiling four-door oak-laminate wardrobe with loft storage and streamlined handles',
      },
    ],
    description:
      'At Silver Pearl, we designed and built a 1,200 sq ft apartment interior centered around warm wood flooring, a textured natural stone feature wall with sculptural artwork, and custom wooden-slat room dividers. A modular kitchen with profile-glass shutters, warm LED headboard accents, and tailored sliding wardrobes bring clean everyday comfort to the home.',
    highlights: [
      'Textured natural stone artwork wall and warm wood-slat dining divider',
      'Warm wood flooring paired with geometric LED-inlaid upholstered headboards',
      'Modular profile-glass kitchen shutters and custom sliding wardrobes',
    ],
  },
  {
    id: 'downtown',
    number: '04',
    title: 'Downtown',
    subtitle:
      'Full-build commercial office with full-wall paneling, hidden door, and lit executive backdrop',
    categoryId: 'turnkey-execution',
    categoryLabel: 'Full Build',
    year: '2026',
    location: 'New 150 Feet Ring Road, near Aqua Marine, Rajkot',
    area: '750 sq ft',
    image: '/option2/projects/downtown/01-executive-cabin-overview.png',
    imageAlt:
      'Downtown commercial office executive desk, high-back chair, backlit geometric backdrop, and glossy taupe cabinetry',
    gallery: [
      {
        src: '/option2/projects/downtown/01-executive-cabin-overview.png',
        alt: 'Executive cabin overview with high-back leather chair, fluted front desk, glowing geometric backdrop, and overhead cabinets',
      },
      {
        src: '/option2/projects/downtown/02-executive-desk-backdrop.png',
        alt: 'Front view across the glossy white executive desk toward the lit geometric feature backdrop and side lounge sofa',
      },
      {
        src: '/option2/projects/downtown/03-executive-storage-wall.png',
        alt: 'Full-height glossy taupe cabinetry framing the illuminated executive work niche and guest seating',
      },
      {
        src: '/option2/projects/downtown/04-paneling-hidden-door.png',
        alt: 'Full-wall grooved paneling featuring a seamlessly integrated flush hidden door beside the glass office entry',
      },
      {
        src: '/option2/projects/downtown/05-meeting-table-view.png',
        alt: 'Conference and executive desk flanked by grooved wall paneling, guest seating, and pleated window drapery',
      },
      {
        src: '/option2/projects/downtown/06-office-full-perspective.png',
        alt: 'Full perspective of the 750 sq ft office showing the executive station, opposite wall paneling, and rear lounge',
      },
      {
        src: '/option2/projects/downtown/07-visitor-lounge-entry.png',
        alt: 'Tailored visitor lounge sofa beside the glass entrance door and adjacent storage console',
      },
    ],
    description:
      'A thoughtfully planned 750 sq ft commercial office featuring full-wall grooved paneling with a seamlessly integrated hidden door on the opposite wall. Central climate control, a striking backlit backdrop with accent lighting, and an authoritative executive seating area give the workspace a bold, composed presence.',
    highlights: [
      'Full-wall grooved paneling with a flush hidden door opposite the desk',
      'Backlit geometric backdrop, accent lighting, and central climate control',
      'Authoritative executive seating zone paired with a tailored visitor lounge',
    ],
  },
];

const formatFilterCount = (count) => String(count).padStart(2, '0');

const HOMES_FILTER_CATEGORIES = ['architectural-design', 'turnkey-execution'];
const INTERIORS_FILTER_CATEGORIES = ['interior-architecture'];

export const OPTION2_GALLERY_FILTERS = [
  {
    id: 'all',
    label: 'All',
    count: formatFilterCount(OPTION2_PROJECTS.length),
    categories: null,
  },
  {
    id: 'homes',
    label: 'Homes',
    count: formatFilterCount(
      OPTION2_PROJECTS.filter((p) => HOMES_FILTER_CATEGORIES.includes(p.categoryId)).length
    ),
    categories: HOMES_FILTER_CATEGORIES,
  },
  {
    id: 'interiors',
    label: 'Interiors & Kitchens',
    count: formatFilterCount(
      OPTION2_PROJECTS.filter((p) => INTERIORS_FILTER_CATEGORIES.includes(p.categoryId)).length
    ),
    categories: INTERIORS_FILTER_CATEGORIES,
  },
];

export const OPTION2_WHY = {
  title: 'Designed and built by one team.',
  description:
    'Most projects lose clarity when design and site execution pull in different directions. At Lumiasia, one studio plans your layout, lighting, and material palette—and stays on site across Rajkot until the final finish is handed over.',
  image: '/option2/projects/karnavati-heights/10-bedroom-feature-wall-detail.png',
  imageAlt:
    'Recessed wood-veneer feature wall frame with warm cove lighting and textured panel from Karnavati Heights in Rajkot',
  imageCaption: 'Backlit veneer feature frame and cove lighting · Karnavati Heights, Rajkot.',
  values: [
    {
      number: '01',
      title: 'From Layout to Handover',
      description:
        'Whether designing a residence or executing a complete apartment or office build, one dedicated studio guides plans, lighting, and finishes end to end.',
    },
    {
      number: '02',
      title: 'Clarity Before Execution',
      description:
        'Floor plans, stretch ceilings, laminates, veneers, and stone surfaces are finalized together on drawings before site work begins.',
    },
    {
      number: '03',
      title: 'Calm, Uncluttered Spaces',
      description:
        'Every wall line, flush hidden door, and recessed lighting detail is planned for quiet everyday living—never over-furnished.',
    },
    {
      number: '04',
      title: 'Transparent, Practical Budgeting',
      description:
        'Honest guidance on laminates, Corian, veneers, glass profiles, and fixtures so your home or office stays practical and on budget.',
    },
  ],
};

export const OPTION2_REVIEWS = {
  title: 'Built cleanly. Loved years later.',
  subtitle: 'What homeowners say after living in a Lumiasia space.',
  items: [
    {
      id: 'review-1',
      initials: 'AK',
      author: 'Homeowner · Penthouse',
      location: '5,800 sq ft',
      quote:
        'Every marble edge and door gap matched the drawings we approved months earlier. Nothing felt rushed or guessed on site.',
    },
    {
      id: 'review-2',
      initials: 'RS',
      author: 'Homeowner · Courtyard Villa',
      location: 'Rajkot',
      quote:
        'Having the architect and carpenters on the same team saved us months of headaches. Weekly photo logs kept our budget right on track.',
    },
    {
      id: 'review-3',
      initials: 'NP',
      author: 'Homeowner · Kitchen & Living',
      location: '4,950 sq ft',
      quote:
        'Two years in, our smoked oak pantry and stone island still feel brand new—doors glide silently and every joint sits dead straight.',
    },
  ],
};

export const OPTION2_FAQ_HEADER = {
  title: 'Simple answers before we start.',
  subtitle:
    'Straightforward details on timelines, budgets, workshop builds, and working from another city.',
};

export const OPTION2_FAQS = [
  {
    id: 'faq-scope',
    question: 'Do you handle both new home architecture and custom interior woodwork?',
    answer:
      'Yes. We design and build new homes from the ground up, as well as full apartment interiors, kitchens, and custom woodwork from our studio in Rajkot across Gujarat and India.',
  },
  {
    id: 'faq-timeline',
    question: 'How long does a typical project take?',
    answer:
      'Full apartment interiors and woodwork take around 6–8 weeks for drawings and samples, plus 4–6 months for building and fitting. Ground-up villas usually take 12–24 months depending on size.',
  },
  {
    id: 'faq-pricing',
    question: 'How do your design fees and build costs work?',
    answer:
      'After an initial call and floor-plan review, we send a clear fixed design fee. When we build, every stone slab, wood finish, hardware set, and civil cost is shared openly with milestone-linked payments.',
  },
  {
    id: 'faq-craft',
    question: 'Where are the cabinets and doors made?',
    answer:
      'All cabinets, wall panels, and solid-wood doors are machine-cut and hand-finished in our workshop in Rajkot, tested together first, and brought to your home for fast, low-dust fitting.',
  },
  {
    id: 'faq-remote',
    question: 'Can we work together if I live overseas or in another city?',
    answer:
      'Yes. Many of our homeowners live abroad or in other cities while we build. We send video walkthroughs every two weeks, clear site photo updates, couriered wood and stone sample boxes, and easy online drawing approvals.',
  },
];

export const OPTION2_ESTIMATE = {
  eyebrow: 'Start a Conversation',
  title: 'Tell us about your home.',
  description:
    'Share what you are planning and a few notes. Within 48 hours, our studio team looks through your note and replies with a quotation and clear schedule guide.',
  infoRows: [
    {
      iconKey: 'location',
      label: 'Studio',
      value: 'Based in Rajkot, Gujarat · Projects across Gujarat & India',
    },
    {
      iconKey: 'building',
      label: 'Scope',
      value: 'Custom homes, full-home interiors, kitchens & custom woodwork',
    },
    {
      iconKey: 'info',
      label: 'First Step',
      value: 'A clear project quotation and timeline guide within 48 hours',
    },
  ],
  serviceOptions: [
    { value: 'architectural-design', label: 'Home Architecture (New Villa / House)' },
    { value: 'interior-architecture', label: 'Interior Design (Full Home)' },
    { value: 'bespoke-millwork', label: 'Custom Woodwork (Doors, Closets & Panels)' },
    { value: 'kitchen-dining', label: 'Kitchens & Dining' },
    { value: 'turnkey-execution', label: 'Full Build (Design + Execution)' },
  ],
  formLabels: {
    name: 'Full name *',
    namePlaceholder: 'Your name',
    email: 'Email address *',
    emailPlaceholder: 'you@domain.com',
    phone: 'Phone or WhatsApp *',
    phonePlaceholder: '+91 98XXX XXXXX',
    service: 'What are you planning? *',
    servicePlaceholder: 'Choose an area',
    brief: 'Any notes or floor-plan details (optional)',
    briefPlaceholder:
      'City, approximate sq ft, when you get keys, or what you want to build...',
    consentPrefix: 'I agree to the ',
    consentLinkText: 'privacy policy',
    consentSuffix: ' and would like Lumiasia to contact me about this project by email or WhatsApp.',
    submitLabel: 'Send an Inquiry',
    submittingLabel: 'Sending inquiry...',
    whatsappLabel: 'Send on WhatsApp',
    actionHint: 'Fill in the required fields (*) and tick the consent box to send.',
  },
  legalLinks: {
    privacyPath: '/privacy',
  },
  success: {
    title: 'Thank you — we got your note.',
    subtitle:
      'Our studio team will review your details and write back within 48 business hours with your quotation.',
    draftTitle: 'Opening your email app with your inquiry.',
    localSubtitle:
      'Your inquiry email is drafted with all of your project details. Just press Send in your email app, or click below to open the draft again.',
    mailtoLabel: 'Open email draft again',
    whatsappTitle: 'Opening WhatsApp with your inquiry.',
    whatsappSubtitle:
      'Your structured inquiry details are pre-filled in WhatsApp. Just press Send, or click below to open WhatsApp again.',
    whatsappAgainLabel: 'Open WhatsApp again',
    referenceLabel: 'Reference Number',
    resetLabel: 'Send another note',
  },
};

export const OPTION2_LEGAL_PAGES = {
  privacy: {
    eyebrow: 'Legal · Lumiasia',
    title: 'Privacy Policy',
    updatedAt: 'Last updated: January 2026',
    intro:
      'Lumiasia respects your privacy and keeps your inquiry details, floor plans, and address strictly private.',
    sections: [
      {
        number: '01',
        title: 'Information You Share',
        body: 'When you fill out our inquiry form, we collect your name, email, phone or WhatsApp number, project scope, and notes solely to respond to you.',
      },
      {
        number: '02',
        title: 'Floor Plan Privacy',
        body: 'Floor plans, site photos, and home addresses shared with us are kept confidential and are never sold or shared with third-party marketers.',
      },
      {
        number: '03',
        title: 'Simple Usage Tracking',
        body: 'Option 2 logs basic button clicks locally in your browser to help us improve clarity. No ad trackers or third-party data brokers run on this page.',
      },
      {
        number: '04',
        title: 'Delete or Update Your Info',
        body: `You can ask us to update or delete your inquiry details anytime by emailing ${configuredStudioEmail} with your reference number.`,
      },
    ],
    ctaLabel: 'Get in touch',
  },
  accessibility: {
    eyebrow: 'Legal · Lumiasia',
    title: 'Accessibility Statement',
    updatedAt: 'Last updated: January 2026',
    intro:
      'Lumiasia aims to make this site easy to read and navigate for everyone, across keyboards, screen readers, and reduced-motion settings.',
    sections: [
      {
        number: '01',
        title: 'Keyboard & Focus Support',
        body: 'Every menu link, service row, project modal, view toggle, and form control works cleanly with keyboard navigation and clear focus outlines.',
      },
      {
        number: '02',
        title: 'Screen Reader Labels',
        body: 'Sections use clear headings, image descriptions, pressed-button states, and accessible modal labels.',
      },
      {
        number: '03',
        title: 'Contrast & Motion',
        body: 'Text colors stay legible on both light and dark sections, and animations stay minimal and respect reduced-motion preferences.',
      },
      {
        number: '04',
        title: 'Need Help?',
        body: `If anything is hard to read or use, or if you would like our portfolio in another format, reach us at ${configuredStudioEmail}.`,
      },
    ],
    ctaLabel: 'Get in touch',
  },
};
