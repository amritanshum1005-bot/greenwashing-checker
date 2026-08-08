export interface BrandAssessment {
  brand_name: string;
  trust_score: number;
  status: 'Trusted' | 'Moderate' | 'Warning';
  summary: string;
  pros: string[];
  cons: string[];
  verified_certifications: string[];
}

export const localBrandsDb: Record<string, BrandAssessment> = {
  patagonia: {
    brand_name: "Patagonia",
    trust_score: 95,
    status: "Trusted",
    summary: "Patagonia is widely recognized as a leader in corporate sustainability. They use organic cotton, recycled polyester, and donate 1% of sales to environmental preservation.",
    pros: [
      "Uses 100% organic cotton and high percentage of recycled materials",
      "Worn Wear program promotes repair and reuse of gear",
      "Certified B Corporation and co-founder of 1% for the Planet"
    ],
    cons: [
      "Premium pricing makes their products less accessible",
      "Some supply chain challenges in tracing all tier-2 raw materials"
    ],
    verified_certifications: ["B Corp", "1% for the Planet", "Fair Trade Certified"]
  },
  "seventh generation": {
    brand_name: "Seventh Generation",
    trust_score: 85,
    status: "Trusted",
    summary: "Seventh Generation specializes in eco-friendly household products. They use bio-based ingredients and post-consumer recycled packaging.",
    pros: [
      "High percentage of USDA Certified Biobased ingredients",
      "Strong focus on PCR (Post-Consumer Recycled) packaging",
      "Certified B Corporation with high transparency ratings"
    ],
    cons: [
      "Owned by Unilever, a massive multinational corporation with a larger overall environmental footprint",
      "Some products still contain synthetic preservatives"
    ],
    verified_certifications: ["B Corp", "USDA Certified Biobased", "Leaping Bunny"]
  },
  zara: {
    brand_name: "Zara",
    trust_score: 25,
    status: "Warning",
    summary: "Zara operates under a fast-fashion business model, which inherently drives high volume consumption and waste. Despite their 'Join Life' sustainability collection, critics point to a lack of supply chain transparency.",
    pros: [
      "Has committed to using 100% sustainable or recycled cotton, linen, and polyester by 2025",
      "Offers clothes collection containers in stores for recycling"
    ],
    cons: [
      "Fast-fashion model relies on rapid production and massive waste generation",
      "Lack of clear, verifiable data on living wages in their supply chain",
      "Join Life claims are often criticized as greenwashing due to volume vs. sustainable percentage"
    ],
    verified_certifications: []
  },
  "h&m": {
    brand_name: "H&M",
    trust_score: 30,
    status: "Warning",
    summary: "H&M is a global fast-fashion retailer. While they release sustainability reports and have a garment collection scheme, they have faced legal actions for misleading green claims and circularity greenwashing.",
    pros: [
      "One of the largest buyers of organic cotton globally",
      "Offers an in-store garment take-back program for circularity"
    ],
    cons: [
      "Inherent overproduction model producing billions of garments yearly",
      "Faced lawsuits in 2022/2023 for misleading 'Conscious Choice' sustainability scorecards",
      "Most collected garments are downcycled or landfilled rather than recycled into new clothes"
    ],
    verified_certifications: ["Global Recycled Standard (GRS)"]
  },
  nestle: {
    brand_name: "Nestle",
    trust_score: 15,
    status: "Warning",
    summary: "Nestle has faced decades of criticism over environmental degradation, massive plastic bottle pollution, and water extraction practices in water-stressed areas.",
    pros: [
      "Committed to making 100% of packaging recyclable or reusable by 2025",
      "Investing in regenerative agriculture practices in cocoa/coffee supply chains"
    ],
    cons: [
      "Consistently named one of the world's top plastic polluters by Break Free From Plastic",
      "Controversies surrounding ground water extraction and bottling operations",
      "Accusations of child labor and deforestation in cocoa sourcing supply chains"
    ],
    verified_certifications: ["Rainforest Alliance"]
  },
  method: {
    brand_name: "Method",
    trust_score: 80,
    status: "Trusted",
    summary: "Method produces stylish, biodegradable household cleaning products. They emphasize design, non-toxic formulations, and recycled ocean plastic packaging.",
    pros: [
      "Cruelty-free formulations and plant-derived cleaning agents",
      "Pioneered packaging made from recycled ocean plastics",
      "Cradle to Cradle certified products"
    ],
    cons: [
      "Owned by SC Johnson, which has a mixed environmental record",
      "Some formulations still contain synthetic colorants and fragrances"
    ],
    verified_certifications: ["Cradle to Cradle", "Leaping Bunny"]
  },
  "coca-cola": {
    brand_name: "Coca-Cola",
    trust_score: 20,
    status: "Warning",
    summary: "Coca-Cola is repeatedly ranked as the world's #1 plastic polluter. Despite advertising campaigns promoting recycling and bio-based plastics, their core business model relies heavily on single-use plastics.",
    pros: [
      "Goal to collect and recycle a bottle or can for every one they sell by 2030",
      "Increasing use of recycled PET (rPET) in bottles"
    ],
    cons: [
      "Identified as the world's top plastic polluter by Break Free From Plastic for multiple consecutive years",
      "Massive water consumption footprint in developing regions",
      "Historical lobbying against container deposit laws and bottle bills"
    ],
    verified_certifications: []
  },
  "amul dahi": {
    brand_name: "Amul Dahi",
    trust_score: 65,
    status: "Moderate",
    summary: "Amul (GCMMF) is India's largest dairy cooperative. They have strong local economic impacts supporting millions of farmers, but dairy farming has significant greenhouse gas emissions, water usage, and plastic waste footprints.",
    pros: [
      "Cooperative model ensures fair profits go directly to farmers",
      "Extensive water harvesting and tree plantation drives across dairy hubs",
      "Gradually introducing eco-friendly paper packaging for various products"
    ],
    cons: [
      "Dairy farming is resource-intensive with high methane emissions",
      "Heavy reliance on single-use plastic packaging for milk, curd, and other products",
      "Lack of a comprehensive publicly disclosed net-zero carbon roadmap"
    ],
    verified_certifications: ["FSSAI", "ISO 22000"]
  },
  "red bull": {
    brand_name: "Red Bull",
    trust_score: 45,
    status: "Moderate",
    summary: "Red Bull produces energy drinks. They use 100% recyclable aluminum cans which drastically reduces packaging weight and transport emissions, but the production of aluminum is highly energy-intensive and they lack major green certifications.",
    pros: [
      "Cans are made of 100% recyclable aluminum, saving 95% energy compared to virgin cans",
      "Uses smart logistics and 'wall-to-wall' production to reduce transportation footprint",
      "Investing in eco-friendly cooling cabinets for retail locations"
    ],
    cons: [
      "Smelting virgin aluminum is extremely carbon and energy-intensive",
      "Lack of transparent reporting on water footprint or agricultural ingredient sourcing",
      "No recognized ecological or fair trade certifications for its ingredients"
    ],
    verified_certifications: []
  },
  "diet coke": {
    brand_name: "Diet Coke",
    trust_score: 20,
    status: "Warning",
    summary: "Diet Coke is owned by The Coca-Cola Company. Coca-Cola is repeatedly ranked as the world's #1 plastic polluter, and while Diet Coke uses recyclable aluminum and plastic, the sheer volume of single-use container waste is immense.",
    pros: [
      "Packaged in highly recyclable aluminum cans and PET bottles",
      "Supports corporate goals to recycle one bottle or can for every one sold by 2030"
    ],
    cons: [
      "Parent company is consistently named the world's top plastic polluter by environmental groups",
      "High water-to-beverage extraction ratios, often drawing from water-stressed regions",
      "Historical opposition and lobbying against container deposit legislation"
    ],
    verified_certifications: []
  },
  "cadbury": {
    brand_name: "Cadbury",
    trust_score: 40,
    status: "Moderate",
    summary: "Cadbury is owned by Mondelēz International. They have committed to sustainable cocoa sourcing via the 'Cocoa Life' program, but they continue to face scrutiny regarding deforestation in West Africa, supply chain traceability issues, and plastic packaging waste.",
    pros: [
      "Cocoa Life program invests in sustainable cocoa farming and community development",
      "Committing to 100% recyclable or reusable packaging by 2025",
      "Sourcing 100% of cocoa sustainably for Cadbury Dairy Milk chocolates"
    ],
    cons: [
      "Ongoing concerns and allegations regarding deforestation in cocoa-growing regions like Ivory Coast",
      "Varying supply chain traceability for palm oil and other agricultural ingredients",
      "High volume of single-use plastic wraps that are difficult to recycle"
    ],
    verified_certifications: ["Cocoa Life"]
  },
  "baskin robbins": {
    brand_name: "Baskin-Robbins",
    trust_score: 35,
    status: "Warning",
    summary: "Baskin-Robbins is a global ice cream parlor chain owned by Inspire Brands. Dairy products (milk, cream) have a high carbon and methane footprint, and their packaging relies heavily on single-use plastics and paper cups with plastic linings.",
    pros: [
      "Inspire Brands has committed to sourcing 100% cage-free eggs for US operations",
      "Transitioning to paper packaging and napkins sourced from certified sustainable forests"
    ],
    cons: [
      "Heavy environmental footprint from dairy sourcing, contributing to methane emissions and high water use",
      "Massive use of single-use plastic spoons, plastic-lined cups, and non-recyclable packaging",
      "Limited public transparency regarding global greenhouse gas emission reductions"
    ],
    verified_certifications: []
  },
  "buskin robins": {
    brand_name: "Baskin-Robbins",
    trust_score: 35,
    status: "Warning",
    summary: "Baskin-Robbins is a global ice cream parlor chain owned by Inspire Brands. Dairy products (milk, cream) have a high carbon and methane footprint, and their packaging relies heavily on single-use plastics and paper cups with plastic linings.",
    pros: [
      "Inspire Brands has committed to sourcing 100% cage-free eggs for US operations",
      "Transitioning to paper packaging and napkins sourced from certified sustainable forests"
    ],
    cons: [
      "Heavy environmental footprint from dairy sourcing, contributing to methane emissions and high water use",
      "Massive use of single-use plastic spoons, plastic-lined cups, and non-recyclable packaging",
      "Limited public transparency regarding global greenhouse gas emission reductions"
    ],
    verified_certifications: []
  },
  "pepsi": {
    brand_name: "Pepsi",
    trust_score: 22,
    status: "Warning",
    summary: "PepsiCo is a leading food and beverage company. Similar to Coca-Cola, they face significant criticism for high volume of single-use plastic waste, high water usage in bottling plants, and agricultural carbon footprint.",
    pros: [
      "Committed to 100% rPET (recycled plastic) packaging in select markets by 2030",
      "Investing in regenerative agriculture across its potato and corn sourcing farms"
    ],
    cons: [
      "Ranked consistently as one of the top global plastic polluters by Break Free From Plastic",
      "High greenhouse gas emissions across supply chain and agricultural sourcing",
      "Substantial water usage in water-scarce regions"
    ],
    verified_certifications: []
  },
  "mother dairy": {
    brand_name: "Mother Dairy",
    trust_score: 60,
    status: "Moderate",
    summary: "Mother Dairy is an Indian food brand manufacturing dairy and fruit products. They have established recycling efforts for plastic pouches, but dairy production remains carbon and methane intensive.",
    pros: [
      "Initiated centralized plastic collection and recycling programs for milk pouches",
      "Direct sourcing from dairy co-ops supports rural milk farmers"
    ],
    cons: [
      "Methane and land-use footprint from intensive dairy farming",
      "Extensive use of single-use plastics for milk and curd packaging"
    ],
    verified_certifications: ["FSSAI"]
  },
  "monster": {
    brand_name: "Monster",
    trust_score: 40,
    status: "Moderate",
    summary: "Monster Beverage Corporation produces energy drinks. They rely on highly recyclable aluminum cans, but lack transparent carbon reduction goals or major green certifications.",
    pros: [
      "Primary packaging is 100% recyclable aluminum cans"
    ],
    cons: [
      "Aluminum smelting is energy-intensive",
      "Minimal public disclosure regarding carbon emissions or water stewardship goals"
    ],
    verified_certifications: []
  },
  "organic india": {
    brand_name: "Organic India",
    trust_score: 92,
    status: "Trusted",
    summary: "Organic India is a pioneer in regenerative organic agriculture and herbal products in India. They work with thousands of small family farmers, utilizing sustainable farming practices without synthetic chemicals.",
    pros: [
      "USDA Organic, India Organic, and Fairtrade certified products",
      "Promotes regenerative organic farming and soil health",
      "Empowers thousands of rural Indian smallholder farmers with fair compensation"
    ],
    cons: [
      "Glass bottle tea packaging is heavier for transport, contributing to shipping emissions",
      "Some individual tea bags still use outer foil envelopes for freshness"
    ],
    verified_certifications: ["USDA Organic", "India Organic", "Fairtrade Certified", "Control Union"]
  },
  "organic tattva": {
    brand_name: "Organic Tattva",
    trust_score: 88,
    status: "Trusted",
    summary: "Organic Tattva is a leading Indian organic food brand offering chemical-free staples, pulses, and spices. All products undergo rigorous chemical testing and hold key organic certifications.",
    pros: [
      "100% pesticide and chemical fertilizer free produce",
      "Certified under NPOP (India Organic) and USDA Organic standards",
      "End-to-end farm traceability and lab testing for batch safety"
    ],
    cons: [
      "Plastic pouch packaging for grains and pulses remains non-biodegradable",
      "Higher price point compared to conventional grocery staples"
    ],
    verified_certifications: ["India Organic", "USDA Organic", "Jaivik Bharat"]
  }
};

export function assessBrandLocally(brandName: string): BrandAssessment {
  const norm = brandName.trim().toLowerCase();
  
  // Try direct lookup
  if (localBrandsDb[norm]) {
    return localBrandsDb[norm];
  }
  
  // Try fuzzy/partial lookup
  const matchKey = Object.keys(localBrandsDb).find(key => norm.includes(key) || key.includes(norm));
  if (matchKey) {
    return localBrandsDb[matchKey];
  }
  
  // Default fallback for unknown brands
  return {
    brand_name: brandName,
    trust_score: 50,
    status: "Moderate",
    summary: `Local assessment for '${brandName}' is moderate. No comprehensive sustainability profile exists in our local database. Please activate Gemini API (by setting GEMINI_API_KEY) to retrieve a real-time, comprehensive sustainability analysis for this brand.`,
    pros: ["No severe environmental warnings currently logged in local database"],
    cons: ["Sufficient sustainability data is not available locally for verification"],
    verified_certifications: []
  };
}
