export interface FoodBrandInfo {
  name: string;
  category: string;
  marketedAs: string;
  parentCompany: string;
  parentTicker: string;
  acquisitionYear?: number;
  greenwashingRiskLevel: "High" | "Medium" | "Low";
  summary: string;
}

export interface FoodConglomerate {
  id: string;
  name: string;
  ticker: string;
  headquarters: string;
  annualRevenue: string;
  plasticPolluterRank: number; // Break Free From Plastic Global Polluter Rank (e.g., 1 = Top Polluter)
  annualPlasticWasteTons: string;
  lobbyingSpendAnnual: string;
  keySubBrands: FoodBrandInfo[];
  lobbyingRecord: {
    issue: string;
    stance: "Opposed" | "Lobbied Against" | "Delayed" | "Supported";
    details: string;
    severity: "High" | "Medium" | "Low";
  }[];
  sustainabilityViolations: string[];
  positiveCommitments: string[];
  transparencyScore: number; // 0 to 100
}

export const FOOD_CONGLOMERATES: FoodConglomerate[] = [
  {
    id: "pepsico",
    name: "PepsiCo, Inc.",
    ticker: "PEP",
    headquarters: "Purchase, NY, USA",
    annualRevenue: "$91.5 Billion",
    plasticPolluterRank: 2,
    annualPlasticWasteTons: "2,500,000 MT",
    lobbyingSpendAnnual: "$4.2 Million",
    transparencyScore: 38,
    keySubBrands: [
      {
        name: "Bare Snacks",
        category: "Fruit & Veggie Chips",
        marketedAs: "100% Real Fruit, Simple Ingredients, Baked, No Additives",
        parentCompany: "PepsiCo, Inc.",
        parentTicker: "PEP",
        acquisitionYear: 2018,
        greenwashingRiskLevel: "High",
        summary: "Marketed as a clean, simple eco-snack, but profit flows directly to PepsiCo, one of the world's top single-use plastic polluters."
      },
      {
        name: "Naked Juice",
        category: "Smoothies & Juices",
        marketedAs: "100% Juice, No Sugar Added, Bare Naked Fruit",
        parentCompany: "PepsiCo, Inc.",
        parentTicker: "PEP",
        acquisitionYear: 1998,
        greenwashingRiskLevel: "High",
        summary: "Previously sued for using 'All Natural' claims while containing synthetic additives and packaging in non-recycled PET plastic bottles."
      },
      {
        name: "Stacy's Pita Chips",
        category: "Snacks & Chips",
        marketedAs: "Non-GMO Project Verified, Simple Recipe, Craft Bakery",
        parentCompany: "PepsiCo, Inc.",
        parentTicker: "PEP",
        acquisitionYear: 2006,
        greenwashingRiskLevel: "Medium",
        summary: "Promotes artisanal bakery roots while benefiting from PepsiCo's mass industrial agricultural supply chains."
      },
      {
        name: "Health-Ade Kombucha (Partner)",
        category: "Beverages",
        marketedAs: "Organic, Fermented, Real Ingredients",
        parentCompany: "PepsiCo (Minority Investor via VEB)",
        parentTicker: "PEP",
        greenwashingRiskLevel: "Medium",
        summary: "Eco-chic organic kombucha backed by venture funding from mega-corporation PepsiCo."
      }
    ],
    lobbyingRecord: [
      {
        issue: "Single-Use Plastic Bottle Deposit Laws (Container Deposit Legislation)",
        stance: "Lobbied Against",
        details: "Actively lobbied through industry trade groups (e.g. American Beverage Association) against mandatory bottle deposit return schemes that force beverage giants to pay for plastic collection.",
        severity: "High"
      },
      {
        issue: "Mandatory Regenerative Agriculture Standards",
        stance: "Delayed",
        details: "Lobbied to soften definitions of 'sustainable agriculture' to allow continued heavy pesticide and synthetic fertilizer application on industrial potato and corn monocultures.",
        severity: "High"
      },
      {
        issue: "Recycled Content Tax & Extended Producer Responsibility (EPR)",
        stance: "Opposed",
        details: "Opposed legislation imposing per-ton virgin plastic taxes on food and beverage packaging manufacturers.",
        severity: "High"
      }
    ],
    sustainabilityViolations: [
      "Named top 3 global plastic polluter by Break Free From Plastic for 6 consecutive years.",
      "Sued by New York State AG in 2023 for plastic pollution harming public waterways and deceptive recycling promises.",
      "Fails to meet internal targets for reducing virgin plastic packaging by 2025."
    ],
    positiveCommitments: [
      "Pledged to use 100% recyclable, compostable, or biodegradable packaging by 2030.",
      "Invested in PepsiCo Positive (pep+) initiative for soil health."
    ]
  },
  {
    id: "nestle",
    name: "Nestlé S.A.",
    ticker: "NESN",
    headquarters: "Vevey, Switzerland",
    annualRevenue: "$103 Billion",
    plasticPolluterRank: 3,
    annualPlasticWasteTons: "3,000,000 MT",
    lobbyingSpendAnnual: "$6.8 Million",
    transparencyScore: 29,
    keySubBrands: [
      {
        name: "Sweet Earth Foods",
        category: "Plant-Based Meats & Frozen Meals",
        marketedAs: "Plant-Based, Farm-Fresh, Sustainable Protein, Conscious Eating",
        parentCompany: "Nestlé S.A.",
        parentTicker: "NESN",
        acquisitionYear: 2017,
        greenwashingRiskLevel: "High",
        summary: "Markets plant-based ethics while owned by Nestlé, which faces ongoing international criticism for water extraction and plastic pollution."
      },
      {
        name: "Garden of Life",
        category: "Vitamins & Supplements",
        marketedAs: "Certified USDA Organic, Non-GMO Verified, Clean Nutrition, Carbon Neutral Certified",
        parentCompany: "Nestlé S.A.",
        parentTicker: "NESN",
        acquisitionYear: 2017,
        greenwashingRiskLevel: "Medium",
        summary: "Uses carbon-neutral labels on supplements while its parent corporation generates 3 million metric tons of plastic annually."
      },
      {
        name: "Orgain",
        category: "Organic Protein Powders",
        marketedAs: "Doctor Developed, Organic, Clean Green Protein",
        parentCompany: "Nestlé Health Science",
        parentTicker: "NESN",
        acquisitionYear: 2022,
        greenwashingRiskLevel: "Medium",
        summary: "Clean green branding now integrated into Nestlé's mass global health portfolio."
      },
      {
        name: "Perrier / San Pellegrino",
        category: "Bottled Mineral Water",
        marketedAs: "Natural Sparkling Mineral Water, Pure Earth Springs",
        parentCompany: "Nestlé Waters",
        parentTicker: "NESN",
        greenwashingRiskLevel: "High",
        summary: "Extensive spring water extraction controversies and plastic bottle litter across global ecosystems."
      }
    ],
    lobbyingRecord: [
      {
        issue: "Groundwater Extraction Regulation & Public Water Access",
        stance: "Lobbied Against",
        details: "Lobbied municipal and state boards to maintain low-cost spring water pumping permits in drought-prone regions (e.g. California, Michigan, Ontario).",
        severity: "High"
      },
      {
        issue: "EU Deforestation Regulation (EUDR) Enforcement",
        stance: "Delayed",
        details: "Requested extensions and flexibility on strict traceability requirements for palm oil and cocoa imports linked to tropical deforestation.",
        severity: "High"
      },
      {
        issue: "Ultra-Processed Foods (UPF) Front-of-Package Warnings",
        stance: "Opposed",
        details: "Lobbied against warning labels highlighting high sugar, sodium, and ultra-processing in commercial food products.",
        severity: "Medium"
      }
    ],
    sustainabilityViolations: [
      "Fines and investigations in France over unauthorized filtering of bottled spring water.",
      "Accusations of failure to eliminate child labor in cocoa supply chains in West Africa.",
      "Global plastic pollution leader across Asian and Latin American coastlines."
    ],
    positiveCommitments: [
      "Targeting net-zero greenhouse gas emissions by 2050.",
      "Committed to sourcing 50% of key ingredients through regenerative agriculture by 2030."
    ]
  },
  {
    id: "unilever",
    name: "Unilever PLC",
    ticker: "UL",
    headquarters: "London, United Kingdom",
    annualRevenue: "$65 Billion",
    plasticPolluterRank: 5,
    annualPlasticWasteTons: "2,100,000 MT",
    lobbyingSpendAnnual: "$3.5 Million",
    transparencyScore: 48,
    keySubBrands: [
      {
        name: "Ben & Jerry's",
        category: "Ice Cream & Frozen Desserts",
        marketedAs: "Peace, Love & Ice Cream, Fair Trade Certified, Caring Dairy, Climate Activist",
        parentCompany: "Unilever PLC",
        parentTicker: "UL",
        acquisitionYear: 2000,
        greenwashingRiskLevel: "Medium",
        summary: "Strong social activist brand ethos, but struggles with plastic tub waste and dairy supply chain methane emissions controlled by Unilever."
      },
      {
        name: "Seventh Generation",
        category: "Plant-Based Cleaners & Household",
        marketedAs: "100% Recycled Bottles, Biobased Formula, Caring for 7 Generations",
        parentCompany: "Unilever PLC",
        parentTicker: "UL",
        acquisitionYear: 2016,
        greenwashingRiskLevel: "Medium",
        summary: "Pioneer eco-friendly brand whose profits bolster Unilever's global consumer goods conglomerate."
      },
      {
        name: "Knorr (Organic Line)",
        category: "Soups & Broths",
        marketedAs: "Future 50 Foods, Sustainable Agriculture, Organic Broths",
        parentCompany: "Unilever PLC",
        parentTicker: "UL",
        greenwashingRiskLevel: "Low",
        summary: "Promotes biodiversity foods while parent company sells non-recyclable multi-layer sachet packets in developing nations."
      }
    ],
    lobbyingRecord: [
      {
        issue: "Global Ban on Non-Recyclable Plastic Sachets",
        stance: "Lobbied Against",
        details: "Lobbied in Southeast Asia to protect single-serve non-recyclable plastic sachets, arguing low-income consumers depend on them.",
        severity: "High"
      },
      {
        issue: "Corporate Sustainability Due Diligence Directive (CSDDD)",
        stance: "Delayed",
        details: "Lobbied to reduce civil liability provisions for global parent corporations over supply chain environmental harms.",
        severity: "Medium"
      }
    ],
    sustainabilityViolations: [
      "Critiqued by Greenpeace for selling 1,700 plastic sachets per second in developing nations.",
      "Backtracking on corporate pledge to reduce virgin plastic packaging by 50%."
    ],
    positiveCommitments: [
      "Advocating for a UN Global Treaty to End Plastic Pollution.",
      "Committed to 100% deforestation-free palm oil, soy, and cocoa supply chains."
    ]
  },
  {
    id: "general_mills",
    name: "General Mills, Inc.",
    ticker: "GIS",
    headquarters: "Minneapolis, MN, USA",
    annualRevenue: "$20 Billion",
    plasticPolluterRank: 12,
    annualPlasticWasteTons: "750,000 MT",
    lobbyingSpendAnnual: "$2.8 Million",
    transparencyScore: 52,
    keySubBrands: [
      {
        name: "Annie's Homegrown",
        category: "Organic Snacks & Mac 'n Cheese",
        marketedAs: "Certified Organic, Non-GMO, Bunny of Approval, Regenerative Farming Pioneer",
        parentCompany: "General Mills, Inc.",
        parentTicker: "GIS",
        acquisitionYear: 2014,
        greenwashingRiskLevel: "Medium",
        summary: "Beloved organic brand now owned by food giant General Mills. While Annie's supports regenerative farming, General Mills continues heavy industrial pesticide reliance on flagship cereals."
      },
      {
        name: "Cascadian Farm Organic",
        category: "Granola & Cereal",
        marketedAs: "Organic Farming Pioneer since 1972, Pollinator Protection, Soil Health",
        parentCompany: "General Mills, Inc.",
        parentTicker: "GIS",
        acquisitionYear: 1999,
        greenwashingRiskLevel: "Low",
        summary: "Legitimate pioneer in organic cereal production, though profits contribute to General Mills' conventional agricultural supply chains."
      },
      {
        name: "Epic Provisions",
        category: "Meat Snacks & Broths",
        marketedAs: "Regenerative Land Management, Grass-Fed, Bison Rangeland Restoration",
        parentCompany: "General Mills, Inc.",
        parentTicker: "GIS",
        acquisitionYear: 2016,
        greenwashingRiskLevel: "Low",
        summary: "High commitment to holistic grazing and regenerative agriculture."
      },
      {
        name: "Muir Glen Organic",
        category: "Canned Tomatoes",
        marketedAs: "USDA Organic, Non-BPA Lining, California Sun-Ripened",
        parentCompany: "General Mills, Inc.",
        parentTicker: "GIS",
        acquisitionYear: 1999,
        greenwashingRiskLevel: "Low",
        summary: "Organic canned line with high sourcing standards owned by General Mills."
      }
    ],
    lobbyingRecord: [
      {
        issue: "Mandatory GMO & Bioengineered Food Labeling",
        stance: "Lobbied Against",
        details: "Spent over $2M opposing state-level mandatory GMO labeling laws (e.g. California Prop 37) before federal compromise laws passed.",
        severity: "High"
      },
      {
        issue: "Glyphosate Pesticide Residue Limits on Oats",
        stance: "Lobbied Against",
        details: "Lobbied regulators against tightening maximum chemical residue limits for glyphosate weedkiller on conventional oat crops.",
        severity: "High"
      }
    ],
    sustainabilityViolations: [
      "Tests by consumer advocacy groups detected trace glyphosate residues in conventional Cheerios and cereal products.",
      "Slow transition of conventional wheat and corn acres to regenerative practices."
    ],
    positiveCommitments: [
      "Pledged to advance regenerative agriculture on 1 million acres of farmland by 2030.",
      "100% renewable electricity for US operations."
    ]
  },
  {
    id: "coca_cola",
    name: "The Coca-Cola Company",
    ticker: "KO",
    headquarters: "Atlanta, GA, USA",
    annualRevenue: "$45.8 Billion",
    plasticPolluterRank: 1,
    annualPlasticWasteTons: "3,400,000 MT",
    lobbyingSpendAnnual: "$6.1 Million",
    transparencyScore: 25,
    keySubBrands: [
      {
        name: "Honest Tea / Honest Kids",
        category: "Organic Juices & Teas",
        marketedAs: "USDA Organic, Fair Trade Certified, Just a Tad Sweet",
        parentCompany: "The Coca-Cola Company",
        parentTicker: "KO",
        acquisitionYear: 2011,
        greenwashingRiskLevel: "High",
        summary: "Bottled organic tea line phased out in glass bottles by Coca-Cola, retaining pouch lines while Coke remains the world's #1 plastic polluter."
      },
      {
        name: "Innocent Drinks",
        category: "Smoothies & Juices",
        marketedAs: "100% Natural Fruit, B Corp Certified, Little Drinks Doing Big Things",
        parentCompany: "The Coca-Cola Company",
        parentTicker: "KO",
        acquisitionYear: 2013,
        greenwashingRiskLevel: "High",
        summary: "B Corp certified smoothie brand whose green ads were banned by UK ASA in 2022 for misleading consumers while Coke pumps out plastic bottles."
      },
      {
        name: "Simply Orange / Simply Juices",
        category: "Fruit Juices",
        marketedAs: "100% Pure Squeezed, Simple Unpeeled Taste",
        parentCompany: "The Coca-Cola Company",
        parentTicker: "KO",
        acquisitionYear: 2001,
        greenwashingRiskLevel: "High",
        summary: "Faced high-profile lawsuit in 2023 over alleged PFAS 'forever chemical' contamination in 'all natural' orange juice."
      }
    ],
    lobbyingRecord: [
      {
        issue: "Bottle Bills & Mandatory Plastic Recycled Content Standards",
        stance: "Lobbied Against",
        details: "Decades of aggressive lobbying opposing container deposit legislation worldwide to avoid financial responsibility for bottle collection.",
        severity: "High"
      },
      {
        issue: "Sugar-Sweetened Beverage Environmental & Public Health Taxes",
        stance: "Lobbied Against",
        details: "Lobbied heavily against municipal eco-taxes and packaging waste surcharges.",
        severity: "High"
      }
    ],
    sustainabilityViolations: [
      "Ranked #1 global plastic polluter by Break Free From Plastic for 6 consecutive years.",
      "Ad campaign in UK banned for greenwashing green promises while increasing virgin plastic usage.",
      "High groundwater depletion in water-stressed communities across India and Mexico."
    ],
    positiveCommitments: [
      "World Without Waste initiative: collect and recycle 1 bottle/can for every one sold by 2030.",
      "Targeting 25% reusable/refillable packaging by 2030."
    ]
  },
  {
    id: "danone",
    name: "Danone S.A.",
    ticker: "BN",
    headquarters: "Paris, France",
    annualRevenue: "$29.5 Billion",
    plasticPolluterRank: 8,
    annualPlasticWasteTons: "1,200,000 MT",
    lobbyingSpendAnnual: "$2.1 Million",
    transparencyScore: 61,
    keySubBrands: [
      {
        name: "Horizon Organic",
        category: "Organic Dairy & Milk",
        marketedAs: "Pioneer Organic Dairy, USDA Organic, Pasture Raised, Soil Health",
        parentCompany: "Danone S.A. (Spun off to Platinum Equity 2024)",
        parentTicker: "BN",
        acquisitionYear: 2016,
        greenwashingRiskLevel: "Low",
        summary: "Pioneer organic dairy brand long owned by Danone, known for strong organic certification compliance."
      },
      {
        name: "Silk",
        category: "Plant-Based Milks & Yogurt",
        marketedAs: "Plant-Based Pioneer, Non-GMO Project Verified, Water Restoration",
        parentCompany: "Danone S.A. (WhiteWave Foods)",
        parentTicker: "BN",
        acquisitionYear: 2016,
        greenwashingRiskLevel: "Low",
        summary: "Market leader in plant-based dairy alternatives with significant water savings compared to traditional dairy."
      },
      {
        name: "So Delicious Dairy Free",
        category: "Coconut & Oat Desserts",
        marketedAs: "B Corp Certified, Organic Ingredients, Mindful Living",
        parentCompany: "Danone S.A.",
        parentTicker: "BN",
        acquisitionYear: 2016,
        greenwashingRiskLevel: "Low",
        summary: "B Corp certified plant-based brand operating within Danone's specialized nutrition unit."
      }
    ],
    lobbyingRecord: [
      {
        issue: "French Duty of Vigilance & Plastic Reduction Mandates",
        stance: "Opposed",
        details: "Faced legal notices under French Duty of Vigilance law for failing to provide an adequate plan to phase out plastic packaging across global supply chains.",
        severity: "Medium"
      }
    ],
    sustainabilityViolations: [
      "Lawsuits in France regarding plastic footprint reduction speed under corporate vigilance laws.",
      "High reliance on single-use plastic yogurt tubs."
    ],
    positiveCommitments: [
      "First global enterprise to adopt Enterprise a Mission (Mission-driven company status in France).",
      "Pledged 30% reduction in methane emissions from fresh milk supply chain by 2030."
    ]
  }
];

export function searchFoodBrands(query: string): {
  matchedBrand?: FoodBrandInfo;
  conglomerate?: FoodConglomerate;
} {
  const clean = query.trim().toLowerCase();
  if (!clean) return {};

  for (const cong of FOOD_CONGLOMERATES) {
    if (cong.name.toLowerCase().includes(clean) || cong.ticker.toLowerCase() === clean) {
      return { conglomerate: cong };
    }

    for (const brand of cong.keySubBrands) {
      if (brand.name.toLowerCase().includes(clean) || clean.includes(brand.name.toLowerCase())) {
        return { matchedBrand: brand, conglomerate: cong };
      }
    }
  }

  return {};
}

export function getAllFoodSubBrands(): (FoodBrandInfo & { conglomerateName: string; conglomerateId: string })[] {
  const result: (FoodBrandInfo & { conglomerateName: string; conglomerateId: string })[] = [];
  for (const cong of FOOD_CONGLOMERATES) {
    for (const brand of cong.keySubBrands) {
      result.push({
        ...brand,
        conglomerateName: cong.name,
        conglomerateId: cong.id
      });
    }
  }
  return result;
}
