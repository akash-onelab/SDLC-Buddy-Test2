import { OccupationType, PolicyCategory } from './Policy';

export interface HealthCondition {
  name: string;
  diagnosed: Date;
  isControlled: boolean;
}

export interface UserLocation {
  state: string;
  country: string;
  zipCode?: string;
}

export interface UserPreferences {
  preferredCategories?: PolicyCategory[];
  maxPremiumBudget?: number;
  minCoverageAmount?: number;
  preferredProviders?: string[];
}

export interface UserProfile {
  id: string;

  // Basic information
  age: number;
  dateOfBirth: Date;

  // Occupation details
  occupation: OccupationType;
  occupationDetails?: string;

  // Health information
  healthConditions: HealthCondition[];
  isSmoker?: boolean;
  hasPreExistingConditions: boolean;

  // Geographic information
  location: UserLocation;

  // Income information
  annualIncome: number;
  incomeVerified?: boolean;

  // Preferences and priorities
  preferences: UserPreferences;

  // Scoring weights (allows users to customize what's important to them)
  scoringWeights?: {
    coverageAmount?: number;
    premium?: number;
    claimSettlementRatio?: number;
    benefitAlignment?: number;
    waitingPeriod?: number;
  };

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
