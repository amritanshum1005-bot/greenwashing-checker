export type RiskScore = 'Low' | 'Medium' | 'High';

export function calculateRisk(claims: string[], certifications: string[]): { score: RiskScore, warning: string | undefined } {
  if (claims.length > 0 && certifications.length > 0) {
    return { score: 'Low', warning: undefined };
  } else if (claims.length > 0 && certifications.length === 0) {
    return { score: 'Medium', warning: 'Potential greenwashing: Claims found without verified certifications.' };
  } else if (claims.length > 1 && certifications.length === 0) {
    return { score: 'High', warning: 'High risk: Multiple claims found with zero proof or certifications.' };
  }
  
  return { score: 'Low', warning: undefined };
}
