export const certificationsMap: Record<string, string> = {
  "fsc": "Forest Stewardship Council",
  "usda": "USDA Organic",
  "ecocert": "EcoCert",
  "energy star": "Energy Star",
  "grs": "Global Recycled Standard"
};

export function verifyCertifications(description: string): string[] {
  const foundCerts: string[] = [];
  const lowerDesc = description.toLowerCase();
  
  Object.keys(certificationsMap).forEach(key => {
    if (lowerDesc.includes(key)) {
      foundCerts.push(certificationsMap[key]);
    }
  });
  
  return foundCerts;
}
