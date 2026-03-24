export enum PolicyCategory {
  LIFE = 'LIFE',
  HEALTH = 'HEALTH',
  AUTO = 'AUTO',
  HOME = 'HOME',
  TRAVEL = 'TRAVEL',
  BUSINESS = 'BUSINESS'
}

export enum OccupationType {
  SALARIED = 'SALARIED',
  SELF_EMPLOYED = 'SELF_EMPLOYED',
  BUSINESS_OWNER = 'BUSINESS_OWNER',
  PROFESSIONAL = 'PROFESSIONAL',
  STUDENT = 'STUDENT',
  RETIRED = 'RETIRED',
  UNEMPLOYED = 'UNEMPLOYED'
}

export interface PolicyEligibility {
  minAge?: number;
  maxAge?: number;
  allowedOccupations?: OccupationType[];
  excludedOccupations?: OccupationType[];
  healthConditions?: {
    allowPreExisting: boolean;
    excludedConditions?: string[];
  };
  geographicRestrictions?: {
    allowedStates?: string[];
    excludedStates?: string[];
    allowedCountries?: string[];
  };
  minIncome?: number;
  maxIncome?: number;
}

export interface PolicyBenefits {
  coverageAmount: number;
  deductible?: number;
  waitingPeriod: number; // in days
  specificBenefits: string[];
}

export interface Policy {
  id: string;
  name: string;
  provider: string;
  category: PolicyCategory;
  description: string;

  // Eligibility criteria for hard filtering
  eligibility: PolicyEligibility;

  // Weighted criteria for soft scoring
  coverageAmount: number;
  premium: {
    monthly?: number;
    annual: number;
  };
  claimSettlementRatio: number; // percentage (0-100)
  benefits: PolicyBenefits;

  // Additional metadata
  rating?: number; // 0-5
  reviewCount?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
