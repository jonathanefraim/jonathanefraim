/* ==========================================================
   CENTRAL DATA FILE — edit this file to update the website.
   ========================================================== */

const SITE = {
  name: "Jojo Jeje",
  tagline: "Great films don't start with big gear. They start with what's already in your pocket.",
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
      "This LUT gives your videos a more cinematic feel with warmer tones and soft, gentle contrast. With just one preset you can record a retro film look straight from your iPhone, no color grading needed.",
      "Perfect for travel videos, fashion, personal vlogs, street and everyday stories."
    ],
    beforeAfter: "assets/images/guide/before-after.webp", // before/after photo (leave "" for none)
    highlights: [
      "Warmer, nostalgic film tones",
      "Soft contrast that stays natural on skin",
      "Record the look live in Blackmagic Camera",
      "One LUT, no color grading needed"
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
   FAQ (shown on the Supports page and product pages)
   To add one: copy a { q: "...", a: "..." } line and edit it.
   ---------------------------------------------------------- */
const FAQ = [
  { q: "Which iPhones can use this LUT?",
    a: "Only iPhones that can record Apple Log: iPhone 15 Pro, 15 Pro Max, 16 Pro, 16 Pro Max, 17 Pro, 17 Pro Max and newer Pro models." },
  { q: "My iPhone is not a Pro model. Can I still use it?",
    a: "Sorry, no. The LUT is made for Apple Log footage only. On normal (non-Log) videos the colors will look wrong." },
  { q: "How do I get the file after I buy?",
    a: "Right after payment you get a Google Drive link with the .cube file and bonus files. Open it on your iPhone, download the .cube file to the Files app, then follow the setup guide." },
  { q: "Do I need the Blackmagic Camera app?",
    a: "It is the easiest way: it is free and lets you record with the look already applied. You can also add the LUT later in an editor like CapCut, DaVinci Resolve, Premiere Pro, Final Cut Pro or LumaFusion." },
  { q: "My video looks grey and flat. Is something wrong?",
    a: "That is how Apple Log looks without a LUT. Make sure the LUT is selected in LUTs Manager and \"Record LUT to Clip\" is turned on, or apply the LUT in your editor." },
  { q: "Which color space should I choose?",
    a: "In Blackmagic Camera go to Settings > Color Space and choose \"Apple Log - HDR\". The LUT will not look right with Rec.709, Rec.2020 or P3." },
  { q: "I need more help. How can I reach you?",
    a: "Send me a DM on TikTok @jonathan_efraim and I will help you set it up." }
];

/* ----------------------------------------------------------
   TOOLS (Pocket Filmmaking Tools, free web tools)
   - featured: true = also show on the Home page
   ---------------------------------------------------------- */
const TOOLS = [
  {
    id: "invoice-maker",
    featured: true,
    name: "Invoice Maker",
    description: "Free invoices and quotations for creators in Indonesia. Rupiah, any PPN or PPh rate, DP, QRIS, signature and stamp, PDF and WhatsApp.",
    image: "assets/images/tools/invoice-maker.webp",
    imageSmall: "assets/images/tools/invoice-maker-sm.webp",
    url: "tools/invoice.html"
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
  { label: "Invoice Maker", note: "Free invoices & quotations for creators", url: "tools/invoice.html" },
  { label: "How to install LUTs", note: "Setup guide", url: "supports.html#setup" }
];
