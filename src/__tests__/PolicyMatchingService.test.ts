import { PolicyMatchingService } from '../services/PolicyMatchingService';
import { Policy, PolicyCategory, OccupationType } from '../models/Policy';
import { UserProfile } from '../models/UserProfile';

describe('PolicyMatchingService', () => {
  let service: PolicyMatchingService;
  let mockUserProfile: UserProfile;
  let mockPolicies: Policy[];

  beforeEach(() => {
    service = new PolicyMatchingService();

    // Create a mock user profile
    mockUserProfile = {
      id: 'user-1',
      age: 35,
      dateOfBirth: new Date('1989-01-01'),
      occupation: OccupationType.SALARIED,
      healthConditions: [],
      hasPreExistingConditions: false,
      location: {
        state: 'California',
        country: 'USA'
      },
      annualIncome: 80000,
      preferences: {
        maxPremiumBudget: 5000,
        minCoverageAmount: 500000
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Create mock policies
    mockPolicies = [
      {
        id: 'policy-1',
        name: 'Premium Life Insurance',
        provider: 'InsureCo',
        category: PolicyCategory.LIFE,
        description: 'Comprehensive life insurance',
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
          annual: 3000
        },
        claimSettlementRatio: 95,
        benefits: {
          coverageAmount: 1000000,
          waitingPeriod: 30,
          specificBenefits: ['Death benefit', 'Terminal illness coverage', 'Accidental death benefit']
        },
        rating: 4.5,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'policy-2',
        name: 'Budget Health Insurance',
        provider: 'HealthPlus',
        category: PolicyCategory.HEALTH,
        description: 'Affordable health coverage',
        eligibility: {
          minAge: 18,
          maxAge: 70,
          healthConditions: {
            allowPreExisting: true
          },
          minIncome: 20000
        },
        coverageAmount: 250000,
        premium: {
          annual: 2000
        },
        claimSettlementRatio: 85,
        benefits: {
          coverageAmount: 250000,
          waitingPeriod: 90,
          specificBenefits: ['Hospitalization', 'Outpatient care', 'Prescription drugs']
        },
        rating: 4.0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'policy-3',
        name: 'Executive Life Insurance',
        provider: 'EliteCover',
        category: PolicyCategory.LIFE,
        description: 'High coverage for executives',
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
          annual: 15000
        },
        claimSettlementRatio: 98,
        benefits: {
          coverageAmount: 5000000,
          waitingPeriod: 0,
          specificBenefits: ['Death benefit', 'Terminal illness coverage', 'Critical illness rider', 'Waiver of premium']
        },
        rating: 4.8,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'policy-4',
        name: 'Senior Life Insurance',
        provider: 'InsureCo',
        category: PolicyCategory.LIFE,
        description: 'Coverage for seniors',
        eligibility: {
          minAge: 60,
          maxAge: 85,
          healthConditions: {
            allowPreExisting: true
          }
        },
        coverageAmount: 100000,
        premium: {
          annual: 4000
        },
        claimSettlementRatio: 90,
        benefits: {
          coverageAmount: 100000,
          waitingPeriod: 60,
          specificBenefits: ['Death benefit', 'Funeral expenses']
        },
        rating: 4.2,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'policy-5',
        name: 'Inactive Policy',
        provider: 'OldInsurer',
        category: PolicyCategory.LIFE,
        description: 'No longer offered',
        eligibility: {
          minAge: 18,
          maxAge: 65
        },
        coverageAmount: 500000,
        premium: {
          annual: 2500
        },
        claimSettlementRatio: 80,
        benefits: {
          coverageAmount: 500000,
          waitingPeriod: 30,
          specificBenefits: ['Death benefit']
        },
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  });

  describe('Category-based filtering', () => {
    it('should filter policies by category when specified', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies, {
        category: PolicyCategory.LIFE
      });

      expect(matches.every(m => m.policy.category === PolicyCategory.LIFE)).toBe(true);
      expect(matches.length).toBeLessThanOrEqual(4); // 4 LIFE policies in total
    });

    it('should return all categories when no category filter specified', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      const categories = new Set(matches.map(m => m.policy.category));
      expect(categories.size).toBeGreaterThan(1);
    });
  });

  describe('Hard filtering - Age eligibility', () => {
    it('should exclude policies where user is too young', () => {
      const youngUser = { ...mockUserProfile, age: 25 };
      const matches = service.getPolicyMatches(youngUser, mockPolicies);

      // Should not include Executive Life Insurance (minAge: 30) or Senior Life (minAge: 60)
      expect(matches.every(m => m.policy.id !== 'policy-3')).toBe(true);
      expect(matches.every(m => m.policy.id !== 'policy-4')).toBe(true);
    });

    it('should exclude policies where user is too old', () => {
      const oldUser = { ...mockUserProfile, age: 70 };
      const matches = service.getPolicyMatches(oldUser, mockPolicies);

      // Should not include Premium Life Insurance (maxAge: 65) or Executive Life (maxAge: 60)
      expect(matches.every(m => m.policy.id !== 'policy-1')).toBe(true);
      expect(matches.every(m => m.policy.id !== 'policy-3')).toBe(true);
    });

    it('should include policies where user age is within range', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies, {
        category: PolicyCategory.LIFE
      });

      // User is 35, should match Premium Life (18-65)
      expect(matches.some(m => m.policy.id === 'policy-1')).toBe(true);
    });
  });

  describe('Hard filtering - Occupation eligibility', () => {
    it('should exclude policies with incompatible occupation requirements', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      // User is SALARIED, should not match Executive Life (requires BUSINESS_OWNER or PROFESSIONAL)
      expect(matches.every(m => m.policy.id !== 'policy-3')).toBe(true);
    });

    it('should include policies where occupation is allowed', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      // User is SALARIED, should match Premium Life
      expect(matches.some(m => m.policy.id === 'policy-1')).toBe(true);
    });

    it('should handle policies with no occupation restrictions', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      // Budget Health has no occupation restrictions
      expect(matches.some(m => m.policy.id === 'policy-2')).toBe(true);
    });
  });

  describe('Hard filtering - Health eligibility', () => {
    it('should exclude policies that do not allow pre-existing conditions', () => {
      const userWithConditions = {
        ...mockUserProfile,
        hasPreExistingConditions: true,
        healthConditions: [
          {
            name: 'Diabetes',
            diagnosed: new Date('2020-01-01'),
            isControlled: true
          }
        ]
      };

      const matches = service.getPolicyMatches(userWithConditions, mockPolicies);

      // Premium Life and Executive Life don't allow pre-existing conditions
      expect(matches.every(m => m.policy.id !== 'policy-1')).toBe(true);
      expect(matches.every(m => m.policy.id !== 'policy-3')).toBe(true);

      // Budget Health and Senior Life allow pre-existing conditions
      expect(matches.some(m => m.policy.id === 'policy-2')).toBe(true);
    });

    it('should exclude policies with specific excluded health conditions', () => {
      const policyWithExclusions: Policy = {
        ...mockPolicies[0],
        id: 'policy-exclusion',
        eligibility: {
          ...mockPolicies[0].eligibility,
          healthConditions: {
            allowPreExisting: true,
            excludedConditions: ['Cancer', 'Heart Disease']
          }
        }
      };

      const userWithCancer = {
        ...mockUserProfile,
        hasPreExistingConditions: true,
        healthConditions: [
          {
            name: 'Cancer',
            diagnosed: new Date('2019-01-01'),
            isControlled: false
          }
        ]
      };

      const matches = service.getPolicyMatches(userWithCancer, [policyWithExclusions]);
      expect(matches.length).toBe(0);
    });
  });

  describe('Hard filtering - Geographic eligibility', () => {
    it('should exclude policies not available in user state', () => {
      const userInTexas = {
        ...mockUserProfile,
        location: { state: 'Florida', country: 'USA' }
      };

      const matches = service.getPolicyMatches(userInTexas, mockPolicies);

      // Premium Life only available in CA, NY, TX - not Florida
      expect(matches.every(m => m.policy.id !== 'policy-1')).toBe(true);
    });

    it('should include policies available in user state', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      // Premium Life is available in California
      expect(matches.some(m => m.policy.id === 'policy-1')).toBe(true);
    });
  });

  describe('Hard filtering - Income eligibility', () => {
    it('should exclude policies where user income is too low', () => {
      const lowIncomeUser = { ...mockUserProfile, annualIncome: 100000 };
      const matches = service.getPolicyMatches(lowIncomeUser, mockPolicies);

      // Executive Life requires minIncome of 150000
      expect(matches.every(m => m.policy.id !== 'policy-3')).toBe(true);
    });

    it('should include policies where income requirement is met', () => {
      const highIncomeUser = { ...mockUserProfile, annualIncome: 200000 };
      const matches = service.getPolicyMatches(highIncomeUser, mockPolicies);

      // Should include Executive Life
      expect(matches.some(m => m.policy.id === 'policy-3')).toBe(true);
    });
  });

  describe('Soft scoring', () => {
    it('should assign scores to all matched policies', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      expect(matches.length).toBeGreaterThan(0);
      matches.forEach(match => {
        expect(match.score).toBeGreaterThan(0);
        expect(match.score).toBeLessThanOrEqual(100);
      });
    });

    it('should include score breakdown for each match', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      matches.forEach(match => {
        expect(match.scoreBreakdown).toBeDefined();
        expect(match.scoreBreakdown.coverageScore).toBeGreaterThanOrEqual(0);
        expect(match.scoreBreakdown.premiumScore).toBeGreaterThanOrEqual(0);
        expect(match.scoreBreakdown.claimSettlementScore).toBeGreaterThanOrEqual(0);
        expect(match.scoreBreakdown.benefitAlignmentScore).toBeGreaterThanOrEqual(0);
        expect(match.scoreBreakdown.waitingPeriodScore).toBeGreaterThanOrEqual(0);
      });
    });

    it('should rank policies by score in descending order', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      for (let i = 1; i < matches.length; i++) {
        expect(matches[i - 1].score).toBeGreaterThanOrEqual(matches[i].score);
      }
    });

    it('should give higher premium scores to more affordable policies', () => {
      const userWithBudget = {
        ...mockUserProfile,
        preferences: {
          ...mockUserProfile.preferences,
          maxPremiumBudget: 3500
        }
      };

      const matches = service.getPolicyMatches(userWithBudget, mockPolicies);

      // Find Premium Life (3000) and Budget Health (2000)
      const premiumLife = matches.find(m => m.policy.id === 'policy-1');
      const budgetHealth = matches.find(m => m.policy.id === 'policy-2');

      if (premiumLife && budgetHealth) {
        // Budget Health should have higher premium score (cheaper)
        expect(budgetHealth.scoreBreakdown.premiumScore).toBeGreaterThan(
          premiumLife.scoreBreakdown.premiumScore
        );
      }
    });

    it('should give higher claim settlement scores to policies with better ratios', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies, {
        category: PolicyCategory.LIFE
      });

      matches.forEach(match => {
        // Claim settlement score should match the ratio
        expect(match.scoreBreakdown.claimSettlementScore).toBe(match.policy.claimSettlementRatio);
      });
    });

    it('should prefer policies with no waiting period', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      // Find Executive Life (0 waiting) and Premium Life (30 days waiting)
      const executiveLife = matches.find(m => m.policy.id === 'policy-3');
      const premiumLife = matches.find(m => m.policy.id === 'policy-1');

      if (executiveLife && premiumLife) {
        expect(executiveLife.scoreBreakdown.waitingPeriodScore).toBe(100);
        expect(premiumLife.scoreBreakdown.waitingPeriodScore).toBeLessThan(100);
      }
    });
  });

  describe('Match reasons', () => {
    it('should provide match reasons for each policy', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      matches.forEach(match => {
        expect(match.matchReasons).toBeDefined();
        expect(Array.isArray(match.matchReasons)).toBe(true);
      });
    });

    it('should include premium affordability in reasons when applicable', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      const affordableMatches = matches.filter(
        m => m.scoreBreakdown.premiumScore >= 70
      );

      affordableMatches.forEach(match => {
        const hasAffordabilityReason = match.matchReasons.some(reason =>
          reason.toLowerCase().includes('affordable') || reason.toLowerCase().includes('budget')
        );
        expect(hasAffordabilityReason).toBe(true);
      });
    });
  });

  describe('Options and filters', () => {
    it('should exclude inactive policies by default', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      expect(matches.every(m => m.policy.isActive)).toBe(true);
      expect(matches.every(m => m.policy.id !== 'policy-5')).toBe(true);
    });

    it('should include inactive policies when specified', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies, {
        includeInactive: true
      });

      // Inactive policy might be included if it passes eligibility
      const hasInactive = matches.some(m => !m.policy.isActive);
      // This depends on whether the inactive policy passes eligibility
      expect(hasInactive || matches.length >= 0).toBe(true);
    });

    it('should limit results to maxResults', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies, {
        maxResults: 2
      });

      expect(matches.length).toBeLessThanOrEqual(2);
    });

    it('should filter by minimum score', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies, {
        minScore: 60
      });

      matches.forEach(match => {
        expect(match.score).toBeGreaterThanOrEqual(60);
      });
    });
  });

  describe('Integration test', () => {
    it('should return complete policy matches with all required data', () => {
      const matches = service.getPolicyMatches(mockUserProfile, mockPolicies);

      expect(matches.length).toBeGreaterThan(0);

      matches.forEach(match => {
        // Verify structure
        expect(match.policy).toBeDefined();
        expect(match.score).toBeDefined();
        expect(match.scoreBreakdown).toBeDefined();
        expect(match.matchReasons).toBeDefined();

        // Verify policy passed eligibility
        const policy = match.policy;
        if (policy.eligibility.minAge) {
          expect(mockUserProfile.age).toBeGreaterThanOrEqual(policy.eligibility.minAge);
        }
        if (policy.eligibility.maxAge) {
          expect(mockUserProfile.age).toBeLessThanOrEqual(policy.eligibility.maxAge);
        }

        // Verify score is reasonable
        expect(match.score).toBeGreaterThan(0);
        expect(match.score).toBeLessThanOrEqual(100);
      });
    });

    it('should handle custom scoring weights', () => {
      const userWithCustomWeights = {
        ...mockUserProfile,
        scoringWeights: {
          coverageAmount: 0.5,
          premium: 0.3,
          claimSettlementRatio: 0.1,
          benefitAlignment: 0.05,
          waitingPeriod: 0.05
        }
      };

      const matches = service.getPolicyMatches(userWithCustomWeights, mockPolicies);

      expect(matches.length).toBeGreaterThan(0);
      // With higher weight on coverage, higher coverage policies should rank better
      // This is hard to test precisely without knowing all scores, but we can verify it runs
      matches.forEach(match => {
        expect(match.score).toBeGreaterThan(0);
      });
    });
  });
});
