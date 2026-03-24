import { Policy, PolicyCategory } from '../models/Policy';
import { UserProfile } from '../models/UserProfile';
import { DEFAULT_SCORING_WEIGHTS, POLICY_CATEGORIES } from '../constants/PolicyCategories';

export interface PolicyMatch {
  policy: Policy;
  score: number;
  scoreBreakdown: {
    coverageScore: number;
    premiumScore: number;
    claimSettlementScore: number;
    benefitAlignmentScore: number;
    waitingPeriodScore: number;
  };
  matchReasons: string[];
}

export interface MatchingOptions {
  category?: PolicyCategory;
  includeInactive?: boolean;
  maxResults?: number;
  minScore?: number;
}

export class PolicyMatchingService {
  /**
   * Main method to get policy matches for a user profile
   */
  public getPolicyMatches(
    userProfile: UserProfile,
    policies: Policy[],
    options: MatchingOptions = {}
  ): PolicyMatch[] {
    const {
      category,
      includeInactive = false,
      maxResults = 20,
      minScore = 0
    } = options;

    // Step 1: Apply category-based filtering if specified
    let filteredPolicies = category
      ? this.filterByCategory(policies, category)
      : policies;

    // Step 2: Filter out inactive policies unless explicitly requested
    if (!includeInactive) {
      filteredPolicies = filteredPolicies.filter(p => p.isActive);
    }

    // Step 3: Apply hard filtering based on eligibility rules
    const eligiblePolicies = this.applyHardFiltering(userProfile, filteredPolicies);

    // Step 4: Apply soft scoring to eligible policies
    const scoredPolicies = this.applySoftScoring(userProfile, eligiblePolicies);

    // Step 5: Filter by minimum score and sort by score (descending)
    const rankedPolicies = scoredPolicies
      .filter(match => match.score >= minScore)
      .sort((a, b) => b.score - a.score);

    // Step 6: Limit results
    return rankedPolicies.slice(0, maxResults);
  }

  /**
   * Category-based filtering
   */
  private filterByCategory(policies: Policy[], category: PolicyCategory): Policy[] {
    return policies.filter(policy => policy.category === category);
  }

  /**
   * Hard filtering based on user eligibility rules
   */
  private applyHardFiltering(userProfile: UserProfile, policies: Policy[]): Policy[] {
    return policies.filter(policy => {
      return (
        this.checkAgeEligibility(userProfile, policy) &&
        this.checkOccupationEligibility(userProfile, policy) &&
        this.checkHealthEligibility(userProfile, policy) &&
        this.checkGeographicEligibility(userProfile, policy) &&
        this.checkIncomeEligibility(userProfile, policy)
      );
    });
  }

  /**
   * Check age eligibility
   */
  private checkAgeEligibility(userProfile: UserProfile, policy: Policy): boolean {
    const { minAge, maxAge } = policy.eligibility;

    if (minAge !== undefined && userProfile.age < minAge) {
      return false;
    }

    if (maxAge !== undefined && userProfile.age > maxAge) {
      return false;
    }

    return true;
  }

  /**
   * Check occupation eligibility
   */
  private checkOccupationEligibility(userProfile: UserProfile, policy: Policy): boolean {
    const { allowedOccupations, excludedOccupations } = policy.eligibility;

    // If there's an exclusion list and user's occupation is in it, reject
    if (excludedOccupations && excludedOccupations.includes(userProfile.occupation)) {
      return false;
    }

    // If there's an allowed list and user's occupation is not in it, reject
    if (allowedOccupations && allowedOccupations.length > 0) {
      return allowedOccupations.includes(userProfile.occupation);
    }

    return true;
  }

  /**
   * Check health eligibility
   */
  private checkHealthEligibility(userProfile: UserProfile, policy: Policy): boolean {
    const healthConditions = policy.eligibility.healthConditions;

    if (!healthConditions) {
      return true;
    }

    // If policy doesn't allow pre-existing conditions and user has them, reject
    if (!healthConditions.allowPreExisting && userProfile.hasPreExistingConditions) {
      return false;
    }

    // Check for specific excluded conditions
    if (healthConditions.excludedConditions && healthConditions.excludedConditions.length > 0) {
      const userConditionNames = userProfile.healthConditions.map(c => c.name.toLowerCase());
      const hasExcludedCondition = healthConditions.excludedConditions.some(excluded =>
        userConditionNames.includes(excluded.toLowerCase())
      );

      if (hasExcludedCondition) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check geographic eligibility
   */
  private checkGeographicEligibility(userProfile: UserProfile, policy: Policy): boolean {
    const geoRestrictions = policy.eligibility.geographicRestrictions;

    if (!geoRestrictions) {
      return true;
    }

    // Check excluded states
    if (geoRestrictions.excludedStates && geoRestrictions.excludedStates.length > 0) {
      if (geoRestrictions.excludedStates.includes(userProfile.location.state)) {
        return false;
      }
    }

    // Check allowed states
    if (geoRestrictions.allowedStates && geoRestrictions.allowedStates.length > 0) {
      if (!geoRestrictions.allowedStates.includes(userProfile.location.state)) {
        return false;
      }
    }

    // Check allowed countries
    if (geoRestrictions.allowedCountries && geoRestrictions.allowedCountries.length > 0) {
      if (!geoRestrictions.allowedCountries.includes(userProfile.location.country)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check income eligibility
   */
  private checkIncomeEligibility(userProfile: UserProfile, policy: Policy): boolean {
    const { minIncome, maxIncome } = policy.eligibility;

    if (minIncome !== undefined && userProfile.annualIncome < minIncome) {
      return false;
    }

    if (maxIncome !== undefined && userProfile.annualIncome > maxIncome) {
      return false;
    }

    return true;
  }

  /**
   * Soft scoring based on weighted criteria
   */
  private applySoftScoring(userProfile: UserProfile, policies: Policy[]): PolicyMatch[] {
    // Use user's custom weights or default weights
    const weights = userProfile.scoringWeights || DEFAULT_SCORING_WEIGHTS;

    return policies.map(policy => {
      const coverageScore = this.scoreCoverage(userProfile, policy);
      const premiumScore = this.scorePremium(userProfile, policy);
      const claimSettlementScore = this.scoreClaimSettlement(policy);
      const benefitAlignmentScore = this.scoreBenefitAlignment(userProfile, policy);
      const waitingPeriodScore = this.scoreWaitingPeriod(policy);

      // Calculate weighted total score
      const totalScore =
        (coverageScore * (weights.coverageAmount || DEFAULT_SCORING_WEIGHTS.coverageAmount)) +
        (premiumScore * (weights.premium || DEFAULT_SCORING_WEIGHTS.premium)) +
        (claimSettlementScore * (weights.claimSettlementRatio || DEFAULT_SCORING_WEIGHTS.claimSettlementRatio)) +
        (benefitAlignmentScore * (weights.benefitAlignment || DEFAULT_SCORING_WEIGHTS.benefitAlignment)) +
        (waitingPeriodScore * (weights.waitingPeriod || DEFAULT_SCORING_WEIGHTS.waitingPeriod));

      const matchReasons = this.generateMatchReasons(
        userProfile,
        policy,
        { coverageScore, premiumScore, claimSettlementScore, benefitAlignmentScore, waitingPeriodScore }
      );

      return {
        policy,
        score: Math.round(totalScore * 100) / 100, // Round to 2 decimal places
        scoreBreakdown: {
          coverageScore,
          premiumScore,
          claimSettlementScore,
          benefitAlignmentScore,
          waitingPeriodScore
        },
        matchReasons
      };
    });
  }

  /**
   * Score coverage amount (higher is better if meets user needs)
   */
  private scoreCoverage(userProfile: UserProfile, policy: Policy): number {
    const minCoverage = userProfile.preferences.minCoverageAmount || 0;
    const categoryInfo = POLICY_CATEGORIES[policy.category];

    // If policy doesn't meet minimum coverage requirement, score lower
    if (policy.coverageAmount < minCoverage) {
      return 0.3;
    }

    // Normalize coverage against typical range for the category
    const normalizedCoverage =
      (policy.coverageAmount - categoryInfo.typicalCoverageRange.min) /
      (categoryInfo.typicalCoverageRange.max - categoryInfo.typicalCoverageRange.min);

    // Clamp between 0 and 1, then scale to 0-100
    return Math.max(0, Math.min(1, normalizedCoverage)) * 100;
  }

  /**
   * Score premium affordability (lower premium is better within budget)
   */
  private scorePremium(userProfile: UserProfile, policy: Policy): number {
    const maxBudget = userProfile.preferences.maxPremiumBudget;
    const annualPremium = policy.premium.annual;

    // If no budget specified, use income-based estimation (10% of annual income)
    const effectiveBudget = maxBudget || (userProfile.annualIncome * 0.10);

    // If premium exceeds budget, give very low score
    if (annualPremium > effectiveBudget) {
      const overage = (annualPremium - effectiveBudget) / effectiveBudget;
      // Exponential decay for over-budget policies
      return Math.max(0, 30 * Math.exp(-overage));
    }

    // Score based on how much budget is left (more savings = higher score)
    const savings = (effectiveBudget - annualPremium) / effectiveBudget;
    return 70 + (savings * 30); // Score between 70-100 for under-budget policies
  }

  /**
   * Score claim settlement ratio (higher is better)
   */
  private scoreClaimSettlement(policy: Policy): number {
    // Claim settlement ratio is already a percentage (0-100)
    // We can use it directly as the score
    return Math.max(0, Math.min(100, policy.claimSettlementRatio));
  }

  /**
   * Score benefit alignment with user needs
   */
  private scoreBenefitAlignment(userProfile: UserProfile, policy: Policy): number {
    const categoryInfo = POLICY_CATEGORIES[policy.category];
    const policyBenefits = policy.benefits.specificBenefits;
    const commonBenefits = categoryInfo.commonBenefits;

    // Calculate what percentage of common benefits this policy covers
    const matchingBenefits = commonBenefits.filter(commonBenefit =>
      policyBenefits.some(policyBenefit =>
        policyBenefit.toLowerCase().includes(commonBenefit.toLowerCase()) ||
        commonBenefit.toLowerCase().includes(policyBenefit.toLowerCase())
      )
    );

    const alignmentRatio = matchingBenefits.length / commonBenefits.length;

    // Bonus points for having more benefits than common ones
    const extraBenefits = Math.max(0, policyBenefits.length - commonBenefits.length);
    const bonus = Math.min(20, extraBenefits * 4); // Up to 20 bonus points

    return Math.min(100, (alignmentRatio * 80) + bonus);
  }

  /**
   * Score waiting period (shorter is better)
   */
  private scoreWaitingPeriod(policy: Policy): number {
    const waitingDays = policy.benefits.waitingPeriod;

    // No waiting period = perfect score
    if (waitingDays === 0) {
      return 100;
    }

    // Exponential decay based on waiting period
    // 30 days = ~85 score, 90 days = ~50 score, 180+ days = ~25 score
    const score = 100 * Math.exp(-waitingDays / 60);
    return Math.max(20, Math.min(100, score));
  }

  /**
   * Generate human-readable match reasons
   */
  private generateMatchReasons(
    userProfile: UserProfile,
    policy: Policy,
    scores: {
      coverageScore: number;
      premiumScore: number;
      claimSettlementScore: number;
      benefitAlignmentScore: number;
      waitingPeriodScore: number;
    }
  ): string[] {
    const reasons: string[] = [];

    // High coverage score
    if (scores.coverageScore >= 70) {
      reasons.push(`Excellent coverage amount of ${policy.coverageAmount.toLocaleString()}`);
    }

    // Good premium affordability
    if (scores.premiumScore >= 70) {
      reasons.push(`Affordable premium within your budget`);
    }

    // High claim settlement ratio
    if (scores.claimSettlementScore >= 90) {
      reasons.push(`Outstanding ${policy.claimSettlementRatio}% claim settlement ratio`);
    } else if (scores.claimSettlementScore >= 75) {
      reasons.push(`Good ${policy.claimSettlementRatio}% claim settlement ratio`);
    }

    // Good benefit alignment
    if (scores.benefitAlignmentScore >= 80) {
      reasons.push(`Comprehensive benefits matching your category needs`);
    }

    // Short waiting period
    if (scores.waitingPeriodScore >= 90) {
      if (policy.benefits.waitingPeriod === 0) {
        reasons.push(`No waiting period`);
      } else {
        reasons.push(`Short ${policy.benefits.waitingPeriod} day waiting period`);
      }
    }

    // High rating
    if (policy.rating && policy.rating >= 4.5) {
      reasons.push(`Highly rated (${policy.rating}/5 stars)`);
    }

    // Preferred provider
    if (userProfile.preferences.preferredProviders?.includes(policy.provider)) {
      reasons.push(`From your preferred provider: ${policy.provider}`);
    }

    return reasons;
  }
}
