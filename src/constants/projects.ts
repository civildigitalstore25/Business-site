export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  projectUrl: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "aasina-curry-house",
    name: "Aasina Curry House",
    category: "Culinary & Dining Experience",
    description:
      "A heritage Malaysian restaurant website and digital dining platform featuring authentic menu showcases, location finder, signature dish spotlights, and customer inquiry workflows.",
    highlights: [
      "Heritage dining & interactive menu showcase",
      "Multi-location finder & direct contact integration",
      "Mobile-optimized responsive culinary interface",
      "Halal dining branding & signature dish spotlights",
    ],
    image: "/projects/aasinacurryhouse.png",
    imageAlt: "Aasina Curry House restaurant website homepage screenshot",
    projectUrl: "https://www.aasinacurryhouse.com/",
  },
  {
    id: "civil-digital",
    name: "Civil Digital Store",
    category: "Engineering Software Store",
    description:
      "A specialized online store providing civil engineering software suites (Revit, AutoCAD, Lumion, Tekla), calculation spreadsheets, ebooks, and direct WhatsApp order support.",
    highlights: [
      "Curated civil & structural software catalog",
      "Digital distribution for engineering tools & ebooks",
      "One-click WhatsApp order placement integration",
      "Searchable product catalog with custom category filters",
    ],
    image: "/projects/civil.png",
    imageAlt: "Civil Digital Store civil engineering software store homepage screenshot",
    projectUrl: "https://www.civildigitalstore.com/",
  },
  {
    id: "cloudora",
    name: "Cloudora Luxury Homestay",
    category: "Hospitality & Booking Platform",
    description:
      "A luxury 5 BHK villa website for Kodaikanal with immersive storytelling, package enquiries, gallery experiences, and conversion-focused booking CTAs for families and groups.",
    highlights: [
      "Full-bleed villa storytelling with package enquiry flows",
      "Amenity, floor-plan, and experience showcase sections",
      "Mobile-first responsive hospitality design",
      "Clear contact, maps, and WhatsApp conversion paths",
    ],
    image: "/projects/cloudora.png",
    imageAlt: "Cloudora Luxury Homestay Kodaikanal villa website homepage screenshot",
    projectUrl: "https://cloudora-web.vercel.app/",
  },
  {
    id: "gifwoods",
    name: "Gifwoods",
    category: "Artisanal Wooden Decor",
    description:
      "A modern e-commerce storefront showcasing handcrafted wooden home decor, nature-inspired wall clocks, plant holders, and custom corporate recognition trophies.",
    highlights: [
      "High-resolution product showcase & hero slider",
      "Corporate gifting request & award customization engine",
      "Seamless shopping cart & guest/user checkout",
      "Nature-inspired branding & responsive mobile layout",
    ],
    image: "/projects/gifwoods.png",
    imageAlt: "Gifwoods artisanal wooden decor homepage screenshot",
    projectUrl: "https://gifwoods.com/",
  },
  {
    id: "grg",
    name: "GRG Engineering & Design",
    category: "Structural Engineering & Surveying",
    description:
      "A professional consultancy website for GRG in Thanjavur — structural engineering, architectural planning, estimation, blueprints, and licensed surveying led by G.R. Gowtham, M.E.",
    highlights: [
      "Service catalog for planning, structural design, and surveying",
      "Principal-led branding with clear enquiry CTAs",
      "Architectural gallery and discipline-focused storytelling",
      "Local SEO-ready structure for Thanjavur clients",
    ],
    image: "/projects/grg.png",
    imageAlt: "GRG Engineering & Design consultancy website homepage screenshot",
    projectUrl: "https://www.grgconstruction.in/",
  },
  {
    id: "ks-build-kart",
    name: "KS Build Kart",
    category: "Building Materials Catalog",
    description:
      "An online catalog and lead-generation site for K.S. Steel Corporation, covering steel, cement, pipes, paints, tools, roofing, and related construction materials.",
    highlights: [
      "Category-based building materials catalog",
      "Brand-trusted product and dealer positioning",
      "WhatsApp and phone enquiry conversion paths",
      "Local supplier branding for Pasupathi Kovil",
    ],
    image: "/projects/ksbuildkart.png",
    imageAlt: "KS Build Kart building materials website preview",
    projectUrl: "https://www.ksbuildkart.in/",
  },
  {
    id: "nk-constructions",
    name: "NK Constructions",
    category: "Civil Engineering & Surveying",
    description:
      "A professional services website for civil engineering, building design, approvals, and land surveying in Thanjavur — built to convert visitors into consultation leads.",
    highlights: [
      "Service catalog for design, approvals, and surveying",
      "Project showcase with clear enquiry CTAs",
      "Local SEO-ready structure for Thanjavur clients",
      "Consultation-focused contact and WhatsApp paths",
    ],
    image: "/projects/nkconstruct.png",
    imageAlt: "NK Constructions civil engineering website homepage screenshot",
    projectUrl: "https://www.nkconstruct.in/",
  },
  {
    id: "playbillo",
    name: "PlayBillo",
    category: "Gaming Cafe Billing SaaS",
    description:
      "Gaming cafe billing software for PS5 lounges, PC gaming arenas, and esports centres — featuring live seat timers, GST billing, UPI & WhatsApp receipts, memberships, bookings, and PC / PS5 locks in one app.",
    highlights: [
      "Live floor timers for PS5, PC, VR & Snooker stations",
      "GST billing with instant UPI & WhatsApp receipts",
      "PC / PS5 session locks, memberships & court bookings",
      "Built for Indian gaming centres and works worldwide",
    ],
    image: "/projects/playbillo.jpg",
    imageAlt: "PlayBillo gaming cafe billing software for PS5 and PC homepage screenshot",
    projectUrl: "https://playbillo.com/",
  },
  {
    id: "softzcart",
    name: "SoftzCart",
    category: "Digital Software E-Commerce",
    description:
      "A full-featured digital software marketplace built by Tomscope — featuring brand categories (Autodesk, Adobe, Microsoft, Antivirus), instant license key distribution, shopping cart, checkout, and admin management workflows.",
    highlights: [
      "Brand-focused software catalog with search & filter",
      "Instant digital checkout & automated fulfillment",
      "Mobile-responsive e-commerce experience",
      "Integrated payment processing & order tracking",
    ],
    image: "/freelance/softzcart.png",
    imageAlt: "SoftzCart digital software e-commerce platform homepage screenshot",
    projectUrl: "https://softzcart.com/",
  },
  {
    id: "vsoil-mill",
    name: "VS Oil Mill",
    category: "Direct-to-Consumer Organic Brand",
    description:
      "An authentic e-commerce store for traditional Mara Chekku wood-pressed oils and A2 ghee, serving 12,000+ families with fresh direct-from-mill shipping across India.",
    highlights: [
      "FSSAI certified organic product catalog & ordering",
      "Pan-India express shipping & delivery calculation",
      "Direct WhatsApp order integration for instant reorders",
      "Trust badges, customer ratings & heritage storytelling",
    ],
    image: "/projects/vsoil.png",
    imageAlt: "VS Oil Mill traditional wood pressed oil homepage screenshot",
    projectUrl: "https://www.vsoilmill.com/",
  },
];

export const FEATURED_PROJECT = PROJECTS[0];

export const PROJECTS_SECTION = {
  eyebrow: "Our Work & Portfolio",
  title: "Projects We've Delivered",
  subtitle:
    "Live websites and platforms we designed and built for businesses across e-commerce, hospitality, engineering, and local retail.",
  featuresLabel: "Key Features & Deliverables",
  visitLabel: "Visit Website",
  liveLabel: "Live Site",
  similarLabel: "Request Similar Project",
  galleryTitle: "Browse all projects",
  galleryHint: "Select a project to preview",
  prevLabel: "Previous project",
  nextLabel: "Next project",
} as const;
