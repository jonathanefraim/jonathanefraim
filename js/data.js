/* ==========================================================
   CENTRAL DATA FILE — edit this file to update the website.
   ========================================================== */

const SITE = {
  name: "Jojo Jeje",
  tagline: "iPhone filmmaking, Apple Log color grading and practical tools.",
  email: "", // e.g. "hello@example.com" (leave empty to hide)
  socials: [
    // { name: "Instagram", url: "https://instagram.com/yourname" },
    { name: "Trakteer", url: "https://trakteer.id/jonathan_efraim" }
  ]
};

/* ----------------------------------------------------------
   PRODUCTS (LUTs)
   To add a new LUT: copy one whole { ... } block, paste it
   below the last one (add a comma between blocks), then edit.
   - id: short name used in the link (lowercase, no spaces)
   - featured: true = also show on the Home page
   - priceOld: crossed-out price (leave "" for none)
   - kofi: leave "" until the Ko-fi link is ready
   ---------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "retro-film",
    featured: true,
    tag: "Best Value", // small ribbon on the Links page (leave "" for none)
    category: "Apple Log LUT",
    name: "Jojo Jeje's Retro Film LUT",
    image: "assets/images/products/retro-film.webp",
    imageSmall: "assets/images/products/retro-film-sm.webp",
    price: "Rp49.000",
    priceOld: "Rp99.000",
    priceUsd: "$2.99",
    priceOldUsd: "$5.99", // crossed-out USD price (leave "" for none)
    rating: 5.0,
    sold: "200+",
    short: "Bring a retro film mood to your iPhone footage.",
    description: [
      "Bring a retro film mood to your iPhone footage!",
      "Warm, nostalgic colors with a soft film feel, made for everyday stories, street and travel videos."
    ],
    warning: "Only compatible with Apple Log footage (iPhone 15 Pro, 15 Pro Max, 16 Pro, 16 Pro Max, 17 Pro, 17 Pro Max, 18 Pro, 18 Pro Max).",
    whatYouGet: [
      "1 Retro Film LUT (.cube file)",
      "Made for Apple Log footage",
      "Installation guide",
      "Free updates"
    ],
    compatibility: [
      "DaVinci Resolve",
      "CapCut",
      "Adobe Premiere Pro",
      "Final Cut Pro",
      "LumaFusion",
      "Blackmagic Camera app"
    ],
    trakteer: "https://trakteer.id/jonathan_efraim/shop/jojo-jejes-retro-film-lut-14HJx",
    kofi: ""
  }
];

/* ----------------------------------------------------------
   FREE ASSETS
   To add one: copy a whole { ... } block and edit it.
   - featured: true = also show on the Links page
   - format / size: leave "" if unknown
   ---------------------------------------------------------- */
const FREE_ASSETS = [
  {
    id: "rounded-frames",
    featured: true,
    name: "Rounded Frames by Jojo Jeje",
    description: "Free rounded frame overlays for your edits.",
    image: "assets/images/free/rounded-frames.webp",
    imageSmall: "assets/images/free/rounded-frames-sm.webp",
    format: "",
    size: "",
    download: "https://drive.google.com/drive/folders/131t7dXsvDTFVBn8OdS7fMkln-0CYVtYd"
  },
  {
    id: "film-burns",
    featured: true,
    name: "Film Burns",
    description: "Free film burn overlays for transitions and a vintage feel.",
    image: "assets/images/free/film-burns.webp",
    imageSmall: "assets/images/free/film-burns-sm.webp",
    format: "",
    size: "",
    download: "https://drive.google.com/drive/folders/10Urm-fiEOgHffLe9klNNpGWp4wLCrGBa"
  },
  {
    id: "sound-effects-daruma",
    featured: true,
    name: "Free Sound Effects by Daruma",
    description: "Free sound effects pack for your edits.",
    image: "assets/images/free/sound-effects-daruma.webp",
    imageSmall: "assets/images/free/sound-effects-daruma-sm.webp",
    format: "",
    size: "",
    download: "https://drive.google.com/drive/folders/1txMbxwPk6XpmSXGEnq532aMKBWnNjQeZ"
  }
];

/* ----------------------------------------------------------
   LINKS PAGE (link in bio)
   Featured products appear automatically at the top.
   Add, remove or reorder the buttons below.
   ---------------------------------------------------------- */
const LINKS = [
  { label: "All Apple Log LUTs", note: "Browse the full catalog", url: "products.html" },
  { label: "Free Assets", note: "Free LUTs, overlays & templates", url: "free-assets.html" },
  { label: "Invoice Maker", note: "Free tool for freelancers · soon", url: "products.html#tools" },
  { label: "How to install LUTs", note: "Setup guide", url: "supports.html#setup" }
];
