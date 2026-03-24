import { PolicyMatchingService } from './src/services/PolicyMatchingService';
import { Policy, PolicyCategory, OccupationType } from './src/models/Policy';
import { UserProfile } from './src/models/UserProfile';

// Example usage of the Policy Matching Service

// Create a sample user profile
const exampleUser: UserProfile = {
  id: 'user-001',
  age: 35,
  dateOfBirth: new Date('1989-01-01'),
  occupation: OccupationType.SALARIED,
  healthConditions: [],
  hasPreExistingConditions: false,
  location: {
    state: 'California',
    country: 'USA',
    zipCode: '90210'
  },
  annualIncome: 80000,
  preferences: {
    maxPremiumBudget: 5000,
    minCoverageAmount: 500000,
    preferredCategories: [PolicyCategory.LIFE, PolicyCategory.HEALTH]
  },
  createdAt: new Date(),
  updatedAt: new Date()
};

// Create sample policies
const examplePolicies: Policy[] = [
  {
    id: 'policy-001',
    name: 'Premium Life Insurance',
    provider: 'InsureCo',
    category: PolicyCategory.LIFE,
    description: 'Comprehensive life insurance with excellent coverage',
    eligibility: {
      minAge: 18,
      maxAge: 65,
      allowedOccupations: [OccupationType.SALARIED, OccupationType.SELF_EMPLOYED],
      healthConditions: {
        allowPreExisting: false
      },
      geographicRestrictions: {
        allowedStates: ['California', 'New York', 'Texas']
      },
      minIncome: 30000
    },
    coverageAmount: 1000000,
    premium: {
      monthly: 250,
      annual: 3000
    },
    claimSettlementRatio: 95,
    benefits: {
      coverageAmount: 1000000,
      waitingPeriod: 30,
      specificBenefits: [
        'Death benefit',
        'Terminal illness coverage',
        'Accidental death benefit',
        'Waiver of premium'
      ]
    },
    rating: 4.5,
    reviewCount: 1250,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'policy-002',
    name: 'Comprehensive Health Plan',
    provider: 'HealthPlus',
    category: PolicyCategory.HEALTH,
    description: 'Complete health coverage for individuals and families',
    eligibility: {
      minAge: 18,
      maxAge: 70,
      healthConditions: {
        allowPreExisting: true,
        excludedConditions: ['Cancer']
      },
      minIncome: 20000
    },
    coverageAmount: 500000,
    premium: {
      monthly: 350,
      annual: 4200
    },
    claimSettlementRatio: 88,
    benefits: {
      coverageAmount: 500000,
      waitingPeriod: 60,
      specificBenefits: [
        'Hospitalization',
        'Outpatient care',
        'Prescription drugs',
        'Preventive care',
        'Emergency services'
      ]
    },
    rating: 4.3,
    reviewCount: 890,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'policy-003',
    name: 'Executive Life Coverage',
    provider: 'EliteCover',
    category: PolicyCategory.LIFE,
    description: 'High-value coverage for executives and professionals',
    eligibility: {
      minAge: 30,
      maxAge: 60,
      allowedOccupations: [OccupationType.BUSINESS_OWNER, OccupationType.PROFESSIONAL],
      healthConditions: {
        allowPreExisting: false
      },
      minIncome: 150000
    },
    coverageAmount: 5000000,
    premium: {
      monthly: 1250,
      annual: 15000
    },
    claimSettlementRatio: 98,
    benefits: {
      coverageAmount: 5000000,
      waitingPeriod: 0,
      specificBenefits: [
        'Death benefit',
        'Terminal illness coverage',
        'Critical illness rider',
        'Disability waiver',
        'Accelerated death benefit'
      ]
    },
    rating: 4.8,
    reviewCount: 420,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Initialize the matching service
const matchingService = new PolicyMatchingService();

// Example 1: Get all matching policies
console.log('=== Example 1: All Matching Policies ===\n');
const allMatches = matchingService.getPolicyMatches(exampleUser, examplePolicies);
allMatches.forEach((match, index) => {
  console.log(`${index + 1}. ${match.policy.name} (${match.policy.provider})`);
  console.log(`   Score: ${match.score}/100`);
  console.log(`   Category: ${match.policy.category}`);
  console.log(`   Premium: $${match.policy.premium.annual}/year`);
  console.log(`   Coverage: $${match.policy.coverageAmount.toLocaleString()}`);
  console.log(`   Match Reasons:`);
  match.matchReasons.forEach(reason => console.log(`   - ${reason}`));
  console.log('');
});

// Example 2: Filter by category (Life Insurance only)
console.log('=== Example 2: Life Insurance Only ===\n');
const lifeMatches = matchingService.getPolicyMatches(exampleUser, examplePolicies, {
  category: PolicyCategory.LIFE
});
lifeMatches.forEach((match, index) => {
  console.log(`${index + 1}. ${match.policy.name} - Score: ${match.score}/100`);
});
console.log('');

// Example 3: Limit results and set minimum score
console.log('=== Example 3: Top 2 Policies with Score >= 70 ===\n');
const topMatches = matchingService.getPolicyMatches(exampleUser, examplePolicies, {
  maxResults: 2,
  minScore: 70
});
topMatches.forEach((match, index) => {
  console.log(`${index + 1}. ${match.policy.name}`);
  console.log(`   Overall Score: ${match.score}/100`);
  console.log(`   Score Breakdown:`);
  console.log(`   - Coverage: ${match.scoreBreakdown.coverageScore.toFixed(1)}`);
  console.log(`   - Premium: ${match.scoreBreakdown.premiumScore.toFixed(1)}`);
  console.log(`   - Claim Settlement: ${match.scoreBreakdown.claimSettlementScore.toFixed(1)}`);
  console.log(`   - Benefits: ${match.scoreBreakdown.benefitAlignmentScore.toFixed(1)}`);
  console.log(`   - Waiting Period: ${match.scoreBreakdown.waitingPeriodScore.toFixed(1)}`);
  console.log('');
});

// Example 4: User with custom scoring weights
console.log('=== Example 4: Custom Scoring Weights (Premium Priority) ===\n');
const budgetUser: UserProfile = {
  ...exampleUser,
  scoringWeights: {
    coverageAmount: 0.15,
    premium: 0.50, // Prioritize affordability
    claimSettlementRatio: 0.20,
    benefitAlignment: 0.10,
    waitingPeriod: 0.05
  }
};
const budgetMatches = matchingService.getPolicyMatches(budgetUser, examplePolicies);
console.log('With premium-focused scoring:');
budgetMatches.forEach((match, index) => {
  console.log(`${index + 1}. ${match.policy.name}`);
  console.log(`   Score: ${match.score}/100`);
  console.log(`   Annual Premium: $${match.policy.premium.annual}`);
  console.log('');
});
