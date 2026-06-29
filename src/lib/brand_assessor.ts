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
