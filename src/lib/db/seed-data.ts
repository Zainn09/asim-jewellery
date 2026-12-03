/**
 * Launch catalogue, bundled with the server.
 *
 * Kept as a TypeScript module rather than JSON so it survives every bundler
 * without import attributes, and so the serverless build always carries a
 * copy — a runtime read from src/ would resolve to nothing in production.
 * Regenerate with `npm run seed:generate`.
 *
 * Placeholder product photography and prices; edit through the studio console.
 */
export const SEED_STORE = {
  "admins": [
    {
      "id": "adm_owner",
      "name": "Studio Admin",
      "email": "admin@asimjewellery.com",
      "passwordHash": "$2b$10$tc/0vcBJWTVccD6fVka5K.mxXVNjgKvR/NWoM/34jhicYkjR8YBUO",
      "role": "ADMIN",
      "createdAt": "2026-11-20T09:00:00.000Z"
    }
  ],
  "customers": [],
  "categories": [
    {
      "id": "cat_rings",
      "slug": "rings",
      "name": "Rings",
      "tagline": "Quiet gestures, held in silver",
      "icon": "circle-dot",
      "position": 1,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_necklaces",
      "slug": "necklaces",
      "name": "Necklaces",
      "tagline": "The line closest to the heart",
      "icon": "link",
      "position": 2,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_earrings",
      "slug": "earrings",
      "name": "Earrings",
      "tagline": "Light, movement and pause",
      "icon": "gem",
      "position": 3,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_bracelets",
      "slug": "bracelets",
      "name": "Bracelets",
      "tagline": "Weight you learn to love",
      "icon": "circle",
      "position": 4,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_bangles",
      "slug": "bangles",
      "name": "Bangles",
      "tagline": "Worn in layers, kept for years",
      "icon": "circle-ellipsis",
      "position": 5,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_pendants",
      "slug": "pendants",
      "name": "Pendants",
      "tagline": "Small objects of meaning",
      "icon": "diamond",
      "position": 6,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_sets",
      "slug": "sets",
      "name": "Jewellery Sets",
      "tagline": "Considered together",
      "icon": "layers",
      "position": 7,
      "featured": true,
      "description": null,
      "image": null
    },
    {
      "id": "cat_statement",
      "slug": "statement",
      "name": "Statement Jewellery",
      "tagline": "For the rooms that remember",
      "icon": "sparkles",
      "position": 8,
      "featured": true,
      "description": null,
      "image": null
    }
  ],
  "collections": [
    {
      "id": "col_signature",
      "slug": "signature",
      "name": "Signature Collection",
      "tagline": "The house in its purest form",
      "palette": "brand",
      "position": 1,
      "featured": true,
      "editorial": true,
      "description": "The pieces that define the studio — sculptural silver forms, restrained detailing, and a finish that feels handmade because it is.",
      "image": "/media/hero-model.webp",
      "heroImage": "/media/hero-atelier-1920.webp"
    },
    {
      "id": "col_everyday-elegance",
      "slug": "everyday-elegance",
      "name": "Everyday Elegance",
      "tagline": "Pieces that never ask for occasion",
      "palette": "brand",
      "position": 2,
      "featured": true,
      "editorial": false,
      "description": "Fine chains, small studs and stackable bands designed to be worn without a second thought, and kept on.",
      "image": "/media/product-necklace-840.webp",
      "heroImage": "/media/hero-model.webp"
    },
    {
      "id": "col_bridal",
      "slug": "bridal",
      "name": "Bridal Collection",
      "tagline": "For the day that begins everything",
      "palette": "burgundy",
      "position": 3,
      "featured": true,
      "editorial": true,
      "description": "Understated bridal silver for the modern bride — heirloom intent, contemporary weight, and pieces made to be worn long after the day.",
      "image": "/media/collection-bridal-1120.webp",
      "heroImage": "/media/collection-bridal-1120.webp"
    },
    {
      "id": "col_gemstone",
      "slug": "gemstone",
      "name": "Gemstone Collection",
      "tagline": "Colour, cut, and quiet fire",
      "palette": "emerald",
      "position": 4,
      "featured": true,
      "editorial": false,
      "description": "Hand-set stones chosen for their particular character — smoky quartz, green onyx and moonstone, each set in a silver frame.",
      "image": "/media/collection-gemstone-1120.webp",
      "heroImage": "/media/collection-gemstone-1120.webp"
    },
    {
      "id": "col_personalised",
      "slug": "personalised",
      "name": "Personalised Jewellery",
      "tagline": "Your words, your initials, your meaning",
      "palette": "burgundy",
      "position": 5,
      "featured": true,
      "editorial": false,
      "description": "Engraved pendants, initial charms and made-to-order pieces created around a name, a date or a phrase you keep returning to.",
      "image": "/media/product-ring-840.webp",
      "heroImage": null
    },
    {
      "id": "col_limited-edition",
      "slug": "limited-edition",
      "name": "Limited Edition",
      "tagline": "Small runs, never repeated",
      "palette": "emerald",
      "position": 6,
      "featured": true,
      "editorial": true,
      "description": "Numbered pieces made in runs of twenty or fewer. When a run closes, the design is retired.",
      "image": "/media/product-earrings-840.webp",
      "heroImage": null
    }
  ],
  "products": [
    {
      "id": "prd_tide-ring",
      "subtitle": "Pearl, held like a drop of water",
      "story": "The band is carved in wax, cast once, then refined by hand so the surface keeps the softness of the original gesture.",
      "comparePrice": null,
      "badge": "Bestseller",
      "status": "PUBLISHED",
      "featured": true,
      "isNew": true,
      "bestSeller": true,
      "salesCount": 132,
      "stock": 7,
      "position": 1,
      "variants": [
        {
          "id": "tide-ring-var-0",
          "price": null,
          "stock": 4,
          "name": "Size 12",
          "group": "Size"
        },
        {
          "id": "tide-ring-var-1",
          "price": null,
          "stock": 4,
          "name": "Size 14",
          "group": "Size"
        },
        {
          "id": "tide-ring-var-2",
          "price": null,
          "stock": 4,
          "name": "Size 16",
          "group": "Size"
        },
        {
          "id": "tide-ring-var-3",
          "price": null,
          "stock": 4,
          "name": "Size 18",
          "group": "Size"
        }
      ],
      "images": [
        {
          "id": "tide-ring-img-0",
          "alt": "Handmade silver ring with a single freshwater pearl, shot on stone",
          "url": "/media/product-ring-840.webp",
          "position": 0
        },
        {
          "id": "tide-ring-img-1",
          "alt": "Tide Ring — detail of the pearl setting",
          "url": "/media/product-ring-560.webp",
          "position": 1
        },
        {
          "id": "tide-ring-img-alt",
          "url": "/media/product-ring-560.webp",
          "alt": "Tide Ring — detail of the pearl setting",
          "position": 2
        }
      ],
      "sku": "AJS-RG-101",
      "slug": "tide-ring",
      "name": "Tide Ring",
      "categoryId": "cat_rings",
      "collectionId": "col_signature",
      "price": 8900,
      "material": "Sterling Silver",
      "gemstone": "Freshwater Pearl",
      "colour": "Silver / Ivory",
      "occasion": "everyday",
      "dimensions": "Band 4 mm, tapering to 7 mm",
      "weight": "4.8 g",
      "age": 6,
      "description": "A single freshwater pearl cradled in an organic silver cup — a ring that looks found rather than made, then quietly proves otherwise.",
      "care": "Remove before swimming or exercise. Polish gently with the studio cloth to restore lustre.",
      "createdAt": "2026-11-14T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_horizon-teardrop-necklace",
      "subtitle": "A single silver drop on a fine chain",
      "story": null,
      "comparePrice": 7600,
      "badge": null,
      "status": "PUBLISHED",
      "featured": true,
      "isNew": true,
      "bestSeller": true,
      "salesCount": 214,
      "stock": 4,
      "position": 2,
      "variants": [
        {
          "id": "horizon-teardrop-necklace-var-0",
          "price": null,
          "stock": 4,
          "name": "16\" / 41 cm",
          "group": "Length"
        },
        {
          "id": "horizon-teardrop-necklace-var-1",
          "price": null,
          "stock": 4,
          "name": "18\" / 46 cm",
          "group": "Length"
        },
        {
          "id": "horizon-teardrop-necklace-var-2",
          "price": null,
          "stock": 4,
          "name": "20\" / 51 cm",
          "group": "Length"
        }
      ],
      "images": [
        {
          "id": "horizon-teardrop-necklace-img-0",
          "alt": "Fine silver chain with teardrop pendant on ivory linen",
          "url": "/media/product-necklace-840.webp",
          "position": 0
        },
        {
          "id": "horizon-teardrop-necklace-img-1",
          "alt": "Teardrop pendant detail",
          "url": "/media/product-necklace-840.webp",
          "position": 1
        },
        {
          "id": "horizon-teardrop-necklace-img-alt",
          "url": "/media/hero-model.webp",
          "alt": "The teardrop chain worn at the collarbone",
          "position": 2
        }
      ],
      "sku": "AJS-NK-214",
      "slug": "horizon-teardrop-necklace",
      "name": "Horizon Teardrop Necklace",
      "categoryId": "cat_necklaces",
      "collectionId": "col_everyday-elegance",
      "price": 6400,
      "material": "Sterling Silver",
      "gemstone": null,
      "colour": "Silver",
      "occasion": "everyday",
      "dimensions": "Chain 44 cm with 3 cm extender; pendant 8 mm",
      "weight": "2.6 g",
      "age": 3,
      "description": "The most-worn piece in the studio: a polished teardrop on a whisper-fine chain that catches light without asking for it.",
      "care": "Store in the supplied pouch. Avoid perfume directly on the pendant.",
      "createdAt": "2026-11-17T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_meridian-hammered-hoops",
      "subtitle": "Hammered silver, catching every turn of the head",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": false,
      "isNew": false,
      "bestSeller": true,
      "salesCount": 187,
      "stock": 4,
      "position": 3,
      "variants": [],
      "images": [
        {
          "id": "meridian-hammered-hoops-img-0",
          "alt": "Pair of hammered silver drop earrings on travertine",
          "url": "/media/product-earrings-840.webp",
          "position": 0
        },
        {
          "id": "meridian-hammered-hoops-img-alt",
          "url": "/media/product-earrings-560.webp",
          "alt": "Hammered surface detail",
          "position": 1
        }
      ],
      "sku": "AJS-ER-318",
      "slug": "meridian-hammered-hoops",
      "name": "Meridian Hammered Hoops",
      "categoryId": "cat_earrings",
      "collectionId": "col_signature",
      "price": 5200,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "everyday",
      "dimensions": "Drop 32 mm; hoop 18 mm",
      "weight": "3.1 g (pair)",
      "age": 40,
      "description": "Each drop is hammered by hand, so no two pairs carry light in quite the same way.",
      "care": "The hammered surface is intentionally irregular; avoid over-polishing.",
      "createdAt": "2026-10-11T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_kiln-cuff",
      "subtitle": "An open cuff with a hand-hammered surface",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": true,
      "isNew": false,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 4,
      "position": 4,
      "variants": [
        {
          "id": "kiln-cuff-var-0",
          "price": null,
          "stock": 4,
          "name": "Small",
          "group": "Size"
        },
        {
          "id": "kiln-cuff-var-1",
          "price": null,
          "stock": 4,
          "name": "Medium",
          "group": "Size"
        },
        {
          "id": "kiln-cuff-var-2",
          "price": null,
          "stock": 4,
          "name": "Large",
          "group": "Size"
        }
      ],
      "images": [
        {
          "id": "kiln-cuff-img-0",
          "alt": "Hammered silver cuff resting on a pale stone",
          "url": "/media/product-bracelet-840.webp",
          "position": 0
        },
        {
          "id": "kiln-cuff-img-alt",
          "url": "/media/product-bracelet-560.webp",
          "alt": "The cuff shown open",
          "position": 1
        }
      ],
      "sku": "AJS-BR-402",
      "slug": "kiln-cuff",
      "name": "Kiln Cuff",
      "categoryId": "cat_bracelets",
      "collectionId": "col_signature",
      "price": 12500,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "everyday",
      "dimensions": "Inner circumference 17 cm, adjustable",
      "weight": "9.4 g",
      "age": 55,
      "description": "A generous open cuff, hammered in one sitting so the texture travels continuously around the arm.",
      "care": "Adjust gently by hand at the open ends only.",
      "createdAt": "2026-09-26T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_moonstone-pendant",
      "subtitle": "A pale stone with an inner glow",
      "story": null,
      "comparePrice": null,
      "badge": "Limited",
      "status": "PUBLISHED",
      "featured": true,
      "isNew": true,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 2,
      "position": 5,
      "variants": [],
      "images": [
        {
          "id": "moonstone-pendant-img-0",
          "alt": "Moonstone pendant in a silver bezel",
          "url": "/media/product-ring-840.webp",
          "position": 0
        },
        {
          "id": "moonstone-pendant-img-alt",
          "url": "/media/collection-gemstone-1120.webp",
          "alt": "Moonstone beside the studio's stone selection",
          "position": 1
        }
      ],
      "sku": "AJS-PD-509",
      "slug": "moonstone-pendant",
      "name": "Moonstone Pendant",
      "categoryId": "cat_pendants",
      "collectionId": "col_gemstone",
      "price": 14500,
      "material": "Sterling Silver",
      "gemstone": "Rainbow Moonstone",
      "colour": "Silver / Pearl White",
      "occasion": "gift",
      "dimensions": "Cabochon 12 × 16 mm; chain 45 cm",
      "weight": "3.2 g",
      "age": 9,
      "description": "A rose-cut moonstone set in a fine silver bezel — quiet colour that shifts as you move.",
      "care": "Moonstone is a softer stone; store separately from harder pieces.",
      "createdAt": "2026-11-11T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_vow-bridal-set",
      "subtitle": "Necklace and earrings, considered as one",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": true,
      "isNew": false,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 1,
      "position": 6,
      "variants": [
        {
          "id": "vow-bridal-set-var-0",
          "price": null,
          "stock": 4,
          "name": "Necklace + Earrings",
          "group": "Set"
        },
        {
          "id": "vow-bridal-set-var-1",
          "price": null,
          "stock": 4,
          "name": "Necklace only",
          "group": "Set"
        }
      ],
      "images": [
        {
          "id": "vow-bridal-set-img-0",
          "alt": "Bridal silver necklace and earring set",
          "url": "/media/product-necklace-840.webp",
          "position": 0
        },
        {
          "id": "vow-bridal-set-img-alt",
          "url": "/media/collection-bridal-1120.webp",
          "alt": "The set on ivory silk",
          "position": 1
        }
      ],
      "sku": "AJS-ST-611",
      "slug": "vow-bridal-set",
      "name": "Vow Bridal Set",
      "categoryId": "cat_sets",
      "collectionId": "col_bridal",
      "price": 42000,
      "material": "Sterling Silver",
      "gemstone": "Freshwater Pearl",
      "colour": "Silver / Ivory",
      "occasion": "wedding",
      "dimensions": "Necklace 42 cm; earrings 24 mm",
      "weight": "18.6 g",
      "age": 70,
      "description": "A restrained bridal pairing — a fine silver chain with a single pearl, and matching pearl drops.",
      "care": "Have the studio service the set before each season of wear.",
      "createdAt": "2026-09-11T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_initial-disc-pendant",
      "subtitle": "One initial, hand-stamped",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": true,
      "isNew": true,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 4,
      "position": 7,
      "variants": [
        {
          "id": "initial-disc-pendant-var-0",
          "price": null,
          "stock": 4,
          "name": "A – F",
          "group": "Initial"
        },
        {
          "id": "initial-disc-pendant-var-1",
          "price": null,
          "stock": 4,
          "name": "G – M",
          "group": "Initial"
        },
        {
          "id": "initial-disc-pendant-var-2",
          "price": null,
          "stock": 4,
          "name": "N – S",
          "group": "Initial"
        },
        {
          "id": "initial-disc-pendant-var-3",
          "price": null,
          "stock": 4,
          "name": "T – Z",
          "group": "Initial"
        }
      ],
      "images": [
        {
          "id": "initial-disc-pendant-img-0",
          "alt": "Silver initial disc pendant",
          "url": "/media/product-necklace-840.webp",
          "position": 0
        },
        {
          "id": "initial-disc-pendant-img-alt",
          "url": "/media/product-necklace-560.webp",
          "alt": "The disc pendant beside its chain",
          "position": 1
        }
      ],
      "sku": "AJS-PD-702",
      "slug": "initial-disc-pendant",
      "name": "Initial Disc Pendant",
      "categoryId": "cat_pendants",
      "collectionId": "col_personalised",
      "price": 5900,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "gift",
      "dimensions": "Disc 11 mm; chain 42 cm",
      "weight": "2.1 g",
      "age": 12,
      "description": "A brushed silver disc hand-stamped with a single initial — add the name of a person, a place or a date.",
      "care": "Engraved surfaces collect less polish; wipe with a dry cloth.",
      "createdAt": "2026-11-08T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_arch-statement-earrings",
      "subtitle": "Sculptural arches for evenings that matter",
      "story": null,
      "comparePrice": 27000,
      "badge": "Limited",
      "status": "PUBLISHED",
      "featured": false,
      "isNew": true,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 3,
      "position": 8,
      "variants": [],
      "images": [
        {
          "id": "arch-statement-earrings-img-0",
          "alt": "Sculptural silver arch statement earrings",
          "url": "/media/product-earrings-840.webp",
          "position": 0
        },
        {
          "id": "arch-statement-earrings-img-alt",
          "url": "/media/product-earrings-840.webp",
          "alt": "Both arches, seen together",
          "position": 1
        }
      ],
      "sku": "AJS-ER-804",
      "slug": "arch-statement-earrings",
      "name": "Arch Statement Earrings",
      "categoryId": "cat_statement",
      "collectionId": "col_limited-edition",
      "price": 23500,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "festive",
      "dimensions": "Drop 64 mm",
      "weight": "7.8 g (pair)",
      "age": 5,
      "description": "Two flattened arcs in high-polished silver, light enough to forget you are wearing them until someone asks.",
      "care": "Store flat so the arcs keep their form.",
      "createdAt": "2026-11-15T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_quiet-bangle-stack",
      "subtitle": "Three bangles, cast from one original",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": false,
      "isNew": false,
      "bestSeller": true,
      "salesCount": 96,
      "stock": 4,
      "position": 9,
      "variants": [
        {
          "id": "quiet-bangle-stack-var-0",
          "price": null,
          "stock": 4,
          "name": "Set of 3",
          "group": "Set"
        },
        {
          "id": "quiet-bangle-stack-var-1",
          "price": null,
          "stock": 4,
          "name": "Single bangle",
          "group": "Set"
        }
      ],
      "images": [
        {
          "id": "quiet-bangle-stack-img-0",
          "alt": "Stack of three silver bangles",
          "url": "/media/product-bracelet-840.webp",
          "position": 0
        },
        {
          "id": "quiet-bangle-stack-img-alt",
          "url": "/media/product-bracelet-840.webp",
          "alt": "The bangles stacked",
          "position": 1
        }
      ],
      "sku": "AJS-BG-905",
      "slug": "quiet-bangle-stack",
      "name": "Quiet Bangle Stack",
      "categoryId": "cat_bangles",
      "collectionId": "col_everyday-elegance",
      "price": 18500,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "everyday",
      "dimensions": "Set of three, 62 mm diameter",
      "weight": "14.2 g",
      "age": 90,
      "description": "Three fine bangles with a softly irregular profile — worn together they sound almost like nothing at all.",
      "care": "Remove individually; the stack is lighter when the pieces stay separate.",
      "createdAt": "2026-08-22T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_onyx-signet-ring",
      "subtitle": "A signet with a dark stone, cut flat",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": true,
      "isNew": false,
      "bestSeller": false,
      "salesCount": 61,
      "stock": 4,
      "position": 10,
      "variants": [
        {
          "id": "onyx-signet-ring-var-0",
          "price": null,
          "stock": 4,
          "name": "Size 14",
          "group": "Size"
        },
        {
          "id": "onyx-signet-ring-var-1",
          "price": null,
          "stock": 4,
          "name": "Size 16",
          "group": "Size"
        },
        {
          "id": "onyx-signet-ring-var-2",
          "price": null,
          "stock": 4,
          "name": "Size 18",
          "group": "Size"
        }
      ],
      "images": [
        {
          "id": "onyx-signet-ring-img-0",
          "alt": "Silver signet ring with a flat black onyx",
          "url": "/media/product-ring-840.webp",
          "position": 0
        },
        {
          "id": "onyx-signet-ring-img-alt",
          "url": "/media/product-ring-840.webp",
          "alt": "The onyx set flat in its bezel",
          "position": 1
        }
      ],
      "sku": "AJS-RG-1007",
      "slug": "onyx-signet-ring",
      "name": "Onyx Signet Ring",
      "categoryId": "cat_rings",
      "collectionId": "col_gemstone",
      "price": 15600,
      "material": "Sterling Silver",
      "gemstone": "Black Onyx",
      "colour": "Silver / Black",
      "occasion": "anniversary",
      "dimensions": "Face 12 × 10 mm; band 3 mm",
      "weight": "6.3 g",
      "age": 30,
      "description": "A flat-cut onyx seated in a simple silver frame — the most architectural piece in the studio.",
      "care": "Onyx is durable but can chip; avoid knocks against hard edges.",
      "createdAt": "2026-10-21T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_linea-bracelet",
      "subtitle": "The plainest bracelet we make",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": false,
      "isNew": true,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 4,
      "position": 11,
      "variants": [],
      "images": [
        {
          "id": "linea-bracelet-img-0",
          "alt": "Fine silver line bracelet",
          "url": "/media/product-bracelet-840.webp",
          "position": 0
        }
      ],
      "sku": "AJS-BR-1102",
      "slug": "linea-bracelet",
      "name": "Linea Bracelet",
      "categoryId": "cat_bracelets",
      "collectionId": "col_everyday-elegance",
      "price": 7800,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "everyday",
      "dimensions": "18 cm adjustable; 1.8 mm profile",
      "weight": "3.4 g",
      "age": 2,
      "description": "A single line of silver with a small continuous clasp — the piece to wear with a watch.",
      "care": "Keep the clasp clean; a little warm water and a soft cloth is enough.",
      "createdAt": "2026-11-18T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_anniversary-heart-pendant",
      "subtitle": "A date, engraved on the reverse",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": false,
      "isNew": false,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 4,
      "position": 12,
      "variants": [],
      "images": [
        {
          "id": "anniversary-heart-pendant-img-0",
          "alt": "Silver heart pendant with engraved date",
          "url": "/media/product-necklace-840.webp",
          "position": 0
        }
      ],
      "sku": "AJS-PD-1203",
      "slug": "anniversary-heart-pendant",
      "name": "Anniversary Heart Pendant",
      "categoryId": "cat_pendants",
      "collectionId": "col_personalised",
      "price": 7200,
      "material": "Sterling Silver",
      "colour": "Silver",
      "occasion": "anniversary",
      "dimensions": "Heart 9 mm; chain 42 cm",
      "weight": "1.9 g",
      "age": 45,
      "description": "A small silver heart, engraved on the back with a date of your choosing.",
      "care": "Engraved dates are deepest when kept dry.",
      "createdAt": "2026-10-06T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    },
    {
      "id": "prd_gilded-bridal-earrings",
      "subtitle": "Pearl drops with a warm gold finish",
      "story": null,
      "comparePrice": null,
      "badge": null,
      "status": "PUBLISHED",
      "featured": false,
      "isNew": false,
      "bestSeller": false,
      "salesCount": 0,
      "stock": 4,
      "position": 13,
      "variants": [],
      "images": [
        {
          "id": "gilded-bridal-earrings-img-0",
          "alt": "Gold vermeil bridal pearl drop earrings",
          "url": "/media/product-earrings-840.webp",
          "position": 0
        }
      ],
      "sku": "AJS-ER-1304",
      "slug": "gilded-bridal-earrings",
      "name": "Gilded Bridal Earrings",
      "categoryId": "cat_earrings",
      "collectionId": "col_bridal",
      "price": 16800,
      "material": "Sterling Silver, Gold Vermeil",
      "gemstone": "Freshwater Pearl",
      "colour": "Gold / Ivory",
      "occasion": "wedding",
      "dimensions": "Drop 38 mm",
      "weight": "5.2 g (pair)",
      "age": 60,
      "description": "A bridal drop finished in gold vermeil — warm next to ivory and rose tones.",
      "care": "Vermeil wears with friction; store separately and avoid abrasive cloths.",
      "createdAt": "2026-09-21T09:00:00.000Z",
      "updatedAt": "2026-11-20T09:00:00.000Z"
    }
  ],
  "reviews": [
    {
      "id": "rev_1",
      "productId": "prd_tide-ring",
      "author": "Hira S.",
      "rating": 5,
      "title": "Wears beautifully every day",
      "body": "I have not taken it off since it arrived. The pearl catches the light without being fussy.",
      "verified": true,
      "createdAt": "2026-11-09T09:00:00.000Z"
    },
    {
      "id": "rev_2",
      "productId": "prd_tide-ring",
      "author": "Amna K.",
      "rating": 5,
      "body": "The finish feels genuinely handmade — small variations that I love.",
      "verified": true,
      "createdAt": "2026-10-20T09:00:00.000Z"
    },
    {
      "id": "rev_3",
      "productId": "prd_horizon-teardrop-necklace",
      "author": "Sana R.",
      "rating": 5,
      "title": "The everyday chain I was looking for",
      "body": "Fine enough to sleep in, and it survived a very long wedding season.",
      "verified": true,
      "createdAt": "2026-11-12T09:00:00.000Z"
    },
    {
      "id": "rev_4",
      "productId": "prd_horizon-teardrop-necklace",
      "author": "Noor F.",
      "rating": 4,
      "body": "Lovely pendant. I sized up the chain and I am glad I did.",
      "verified": true,
      "createdAt": "2026-10-25T09:00:00.000Z"
    },
    {
      "id": "rev_5",
      "productId": "prd_kiln-cuff",
      "author": "Mehwish A.",
      "rating": 5,
      "body": "Substantial without being heavy. The hammering is beautiful in daylight.",
      "verified": true,
      "createdAt": "2026-11-03T09:00:00.000Z"
    },
    {
      "id": "rev_6",
      "productId": "prd_meridian-hammered-hoops",
      "author": "Zoya I.",
      "rating": 5,
      "body": "Light on the ear and they move beautifully.",
      "verified": true,
      "createdAt": "2026-11-15T09:00:00.000Z"
    },
    {
      "id": "rev_7",
      "productId": "prd_initial-disc-pendant",
      "author": "Rabia N.",
      "rating": 5,
      "body": "Bought two for my sisters with their initials. The stamping is crisp.",
      "verified": true,
      "createdAt": "2026-11-06T09:00:00.000Z"
    }
  ],
  "orders": [],
  "articles": [
    {
      "id": "art_1",
      "slug": "how-to-layer-silver-necklaces",
      "title": "How to layer silver necklaces without the tangle",
      "category": "Styling Guides",
      "readingTime": 5,
      "featured": true,
      "status": "PUBLISHED",
      "excerpt": "Three lengths, two textures and one rule about clasps — a studio guide to building a layered neckline that works with what you already own.",
      "image": "/media/product-necklace.jpg",
      "imageAlt": "Layered silver necklaces on ivory linen",
      "seoTitle": "How to layer silver necklaces | Asim Jewellery Studio",
      "seoDescription": "A studio guide to layering silver necklaces — chain lengths, textures and the small details that stop a necklace stack from tangling.",
      "publishedAt": "2026-11-11T09:00:00.000Z",
      "updatedAt": "2026-11-11T09:00:00.000Z",
      "content": "## Start with three lengths\n\nA layered neckline reads best when the chains sit at clearly different points: a short 40–42 cm piece near the collarbone, a 46 cm chain below it, and a 50–55 cm pendant as the lowest note.\n\n## Mix texture, not colour\n\nKeep every layer in the same metal, and vary the texture instead — a fine cable chain, a slightly heavier curb, and one pendant. The eye reads the difference as depth.\n\n## The clasp rule\n\nTurn every clasp to the back of the neck as you fasten. It sounds obvious; it is the single most common reason a stack tangles by evening.\n\n## Give the layers somewhere to sit\n\nA pendant needs space around it. If your longest chain carries a stone, keep the layer above it plain."
    },
    {
      "id": "art_2",
      "slug": "caring-for-sterling-silver",
      "title": "Caring for sterling silver, honestly",
      "category": "Jewellery Care",
      "readingTime": 4,
      "featured": false,
      "status": "PUBLISHED",
      "excerpt": "Tarnish is not damage. What actually causes it, how to remove it without abrasive cloths, and when to send a piece back to the studio.",
      "image": "/media/product-bracelet.jpg",
      "imageAlt": "Hammered silver cuff receiving a polish",
      "seoTitle": "Caring for sterling silver | Asim Jewellery Studio",
      "seoDescription": "What causes silver tarnish, how to clean it safely at home, and when a piece should come back to the studio for servicing.",
      "publishedAt": "2026-10-23T09:00:00.000Z",
      "updatedAt": "2026-10-23T09:00:00.000Z",
      "content": "## Tarnish is chemistry, not neglect\n\nSilver reacts with sulphur in air, wool and some cosmetics. A slightly warm, dry cloth removes most surface tarnish; abrasive polishes remove silver along with it, which is why they should be a last resort.\n\n## The everyday routine\n\nWear your silver often — the oils on skin slow tarnish. Store pieces dry, in the pouch or box they arrived in, away from direct light.\n\n## When to ask us\n\nIf a clasp feels loose, a stone moves in its setting, or an engraving has worn, send it back. Most servicing is done at the bench in a few days."
    },
    {
      "id": "art_3",
      "slug": "choosing-a-bridal-piece-you-will-wear-again",
      "title": "Choosing a bridal piece you will wear again",
      "category": "Collection Stories",
      "readingTime": 6,
      "featured": false,
      "status": "PUBLISHED",
      "excerpt": "Bridal jewellery is an investment in memory. A short, unromantic guide to choosing forms that survive the day after.",
      "image": "/media/product-necklace.jpg",
      "imageAlt": "Bridal pearl necklace and earrings",
      "seoTitle": "Choosing bridal jewellery you will wear again",
      "seoDescription": "How to choose bridal silver jewellery that works after the wedding day — weight, length and the pieces worth remembering.",
      "publishedAt": "2026-09-29T09:00:00.000Z",
      "updatedAt": "2026-09-29T09:00:00.000Z",
      "content": "## Weight is a promise\n\nA necklace worn for fourteen hours should feel like almost nothing at the end of the evening. Ask about the weight before the design.\n\n## Length decides everything\n\nA neckline that sits at the collarbone is the most versatile thing you can own. Necklaces designed for a specific neckline are wonderful on the day and difficult afterwards.\n\n## Buy for the second occasion\n\nThe piece worth buying is the one that works for the next ten anniversaries, not only for the photographs."
    }
  ],
  "enquiries": [],
  "subscribers": [],
  "campaigns": [
    {
      "id": "cmp_hero",
      "key": "hero",
      "eyebrow": "The Studio, 2026",
      "title": "An expression of elegance. A piece of your story.",
      "copy": "Discover jewellery created to celebrate individuality, meaningful moments, and timeless beauty.",
      "ctaLabel": "Explore collections",
      "ctaHref": "/collections",
      "image": "/media/hero-atelier.jpg",
      "active": true
    },
    {
      "id": "cmp_gifting",
      "key": "gifting",
      "eyebrow": "The Art of Giving",
      "title": "The art of giving",
      "copy": "Discover pieces that make every moment unforgettable.",
      "ctaLabel": "Explore gifting",
      "ctaHref": "/gifting",
      "image": "/media/editorial-gifting.jpg",
      "active": true
    },
    {
      "id": "cmp_atelier",
      "key": "atelier",
      "eyebrow": "The Jewellery Atelier",
      "title": "Beauty is in every detail.",
      "copy": "Explore the form, finish and fine details that make every piece distinctive.",
      "ctaLabel": "Discover the atelier",
      "ctaHref": "/atelier",
      "image": null,
      "active": true
    }
  ],
  "faqs": [
    {
      "id": "faq_1",
      "group": "Orders",
      "question": "How long does delivery take?",
      "answer": "In-stock pieces are dispatched within 2 working days and usually arrive within 3–5 working days across Pakistan. Made-to-order and engraved pieces need 7–10 working days at the bench before dispatch.",
      "position": 0
    },
    {
      "id": "faq_2",
      "group": "Orders",
      "question": "Can I request a made-to-order piece?",
      "answer": "Yes. Many studio designs can be made to order, and we also accept a limited number of bespoke commissions each month. Write to the studio with your idea, a deadline, and any reference images.",
      "position": 1
    },
    {
      "id": "faq_3",
      "group": "Orders",
      "question": "Do you ship internationally?",
      "answer": "We ship internationally by arrangement. Contact the studio with the destination address and we will confirm courier options and any applicable duties before dispatching.",
      "position": 2
    },
    {
      "id": "faq_4",
      "group": "Care",
      "question": "What is your jewellery care advice?",
      "answer": "Keep silver dry and stored in the pouch supplied. Remove jewellery before swimming, exercising or applying lotions and perfumes. A soft, dry cloth is enough for everyday cleaning.",
      "position": 3
    },
    {
      "id": "faq_5",
      "group": "Care",
      "question": "Do you service pieces after purchase?",
      "answer": "Yes. Repolishing, clasp replacement, re-stringing and engraving are all possible at the bench. Get in touch with a photograph of the piece and we will advise.",
      "position": 4
    },
    {
      "id": "faq_6",
      "group": "Returns",
      "question": "What is your returns policy?",
      "answer": "Unworn pieces in their original packaging may be returned within 14 days of delivery for a credit or exchange. Engraved, personalised and made-to-order pieces are final sale unless faulty.",
      "position": 5
    },
    {
      "id": "faq_7",
      "group": "Returns",
      "question": "Is the packaging suitable for gifting?",
      "answer": "Every piece arrives in a studio box with a care card and a cotton pouch. Add a gift note at checkout and we will write it by hand.",
      "position": 6
    }
  ],
  "settings": [
    {
      "key": "store.name",
      "value": "Asim Jewellery Studio"
    },
    {
      "key": "store.email",
      "value": "studio@asimjewellery.com"
    },
    {
      "key": "store.phone",
      "value": ""
    },
    {
      "key": "store.instagram",
      "value": "https://www.instagram.com/asimsilverjewellery"
    },
    {
      "key": "store.currency",
      "value": "PKR"
    },
    {
      "key": "store.freeShippingThreshold",
      "value": "15000"
    },
    {
      "key": "store.shippingFlat",
      "value": "350"
    },
    {
      "key": "store.city",
      "value": "Lahore"
    },
    {
      "key": "store.country",
      "value": "Pakistan"
    }
  ]
} as const;
