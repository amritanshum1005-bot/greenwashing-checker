export const buzzwords = [
  "eco-friendly", "organic", "sustainable", "carbon-neutral",
  "biodegradable", "cruelty-free", "non-toxic", "recycled"
];

export function extractClaims(description: string): string[] {
  const foundClaims: string[] = [];
  const lowerDesc = description.toLowerCase();
  
  buzzwords.forEach(word => {
    if (lowerDesc.includes(word)) {
      foundClaims.push(word);
    }
  });
  
  return Array.from(new Set(foundClaims));
}
