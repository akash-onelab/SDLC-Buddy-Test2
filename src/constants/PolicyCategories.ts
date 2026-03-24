import { PolicyCategory } from '../models/Policy';

export interface CategoryInfo {
  category: PolicyCategory;
  displayName: string;
  description: string;
  commonBenefits: string[];
  typicalCoverageRange: {
    min: number;
    max: number;
  };
}

export const POLICY_CATEGORIES: Record<PolicyCategory, CategoryInfo> = {
  [PolicyCategory.LIFE]: {
    category: PolicyCategory.LIFE,
    displayName: 'Life Insurance',
    description: 'Provides financial protection to beneficiaries in the event of death',
    commonBenefits: [
      'Death benefit',
      'Terminal illness coverage',
      'Accidental death benefit',
      'Waiver of premium'
    ],
    typicalCoverageRange: {
      min: 100000,
      max: 10000000
    }
  },
  [PolicyCategory.HEALTH]: {
    category: PolicyCategory.HEALTH,
    displayName: 'Health Insurance',
    description: 'Covers medical expenses and healthcare services',
    commonBenefits: [
      'Hospitalization',
      'Outpatient care',
      'Prescription drugs',
      'Preventive care',
      'Emergency services'
    ],
    typicalCoverageRange: {
      min: 50000,
      max: 5000000
    }
  },
  [PolicyCategory.AUTO]: {
    category: PolicyCategory.AUTO,
    displayName: 'Auto Insurance',
    description: 'Provides coverage for vehicle-related damages and liabilities',
    commonBenefits: [
      'Collision coverage',
      'Comprehensive coverage',
      'Liability coverage',
      'Personal injury protection',
      'Uninsured motorist coverage'
    ],
    typicalCoverageRange: {
      min: 25000,
      max: 1000000
    }
  },
  [PolicyCategory.HOME]: {
    category: PolicyCategory.HOME,
    displayName: 'Home Insurance',
    description: 'Protects your home and personal property from damages and theft',
    commonBenefits: [
      'Dwelling coverage',
      'Personal property coverage',
      'Liability protection',
      'Additional living expenses',
      'Medical payments'
    ],
    typicalCoverageRange: {
      min: 100000,
      max: 5000000
    }
  },
  [PolicyCategory.TRAVEL]: {
    category: PolicyCategory.TRAVEL,
    displayName: 'Travel Insurance',
    description: 'Covers unexpected events during travel including medical emergencies and trip cancellations',
    commonBenefits: [
      'Trip cancellation',
      'Medical emergency abroad',
      'Lost luggage',
      'Travel delay',
      'Emergency evacuation'
    ],
    typicalCoverageRange: {
      min: 10000,
      max: 500000
    }
  },
  [PolicyCategory.BUSINESS]: {
    category: PolicyCategory.BUSINESS,
    displayName: 'Business Insurance',
    description: 'Protects businesses from financial losses due to various risks',
    commonBenefits: [
      'General liability',
      'Professional liability',
      'Property insurance',
      'Business interruption',
      'Workers compensation'
    ],
    typicalCoverageRange: {
      min: 500000,
      max: 10000000
    }
  }
};

export const DEFAULT_SCORING_WEIGHTS = {
  coverageAmount: 0.25,
  premium: 0.30,
  claimSettlementRatio: 0.25,
  benefitAlignment: 0.15,
  waitingPeriod: 0.05
};
