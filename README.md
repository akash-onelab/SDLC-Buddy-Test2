# SDLC-Buddy-Core: Policy Matching Engine

A sophisticated policy matching engine for the SDLC Buddy platform that intelligently matches users with relevant insurance policies based on eligibility criteria and personalized scoring.

## Features

### 🎯 Hard Filtering
The engine applies strict eligibility rules to filter out incompatible policies based on:
- **Age**: Minimum and maximum age requirements
- **Occupation**: Allowed/excluded occupation types
- **Health**: Pre-existing conditions and specific health restrictions
- **Geography**: State and country availability
- **Income**: Minimum and maximum income requirements

### 📊 Soft Scoring
Eligible policies are scored using weighted criteria:
- **Coverage Amount** (25%): Higher coverage gets better scores
- **Premium Affordability** (30%): Lower premiums within budget score higher
- **Claim Settlement Ratio** (25%): Better settlement history scores higher
- **Benefit Alignment** (15%): More comprehensive benefits score higher
- **Waiting Period** (5%): Shorter waiting periods score higher

*Note: Users can customize these weights based on their priorities.*

### 🏷️ Category-Based Filtering
Supports filtering by insurance categories:
- Life Insurance
- Health Insurance
- Auto Insurance
- Home Insurance
- Travel Insurance
- Business Insurance

## Installation

```bash
npm install
```

## Usage

```typescript
import { PolicyMatchingService, UserProfile, Policy, PolicyCategory } from 'sdlc-buddy-core';

// Initialize the service
const matchingService = new PolicyMatchingService();

// Define user profile
const userProfile: UserProfile = {
  id: 'user-123',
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
    minCoverageAmount: 500000,
    preferredCategories: [PolicyCategory.LIFE]
  },
  createdAt: new Date(),
  updatedAt: new Date()
};

// Get policy matches
const matches = matchingService.getPolicyMatches(userProfile, allPolicies, {
  category: PolicyCategory.LIFE, // Optional: filter by category
  maxResults: 10,                // Optional: limit results
  minScore: 60                   // Optional: minimum score threshold
});

// Process results
matches.forEach(match => {
  console.log(`Policy: ${match.policy.name}`);
  console.log(`Score: ${match.score}/100`);
  console.log(`Reasons: ${match.matchReasons.join(', ')}`);
  console.log('---');
});
```

## Custom Scoring Weights

Users can customize the importance of different criteria:

```typescript
const userProfile: UserProfile = {
  // ... other fields
  scoringWeights: {
    coverageAmount: 0.4,      // 40% weight on coverage
    premium: 0.3,             // 30% weight on affordability
    claimSettlementRatio: 0.2, // 20% weight on claim history
    benefitAlignment: 0.05,   // 5% weight on benefits
    waitingPeriod: 0.05       // 5% weight on waiting period
  }
};
```

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Project Structure

```
src/
├── models/
│   ├── Policy.ts          # Policy model with eligibility criteria
│   └── UserProfile.ts     # User profile model
├── services/
│   └── PolicyMatchingService.ts  # Core matching engine
├── constants/
│   └── PolicyCategories.ts       # Category definitions and defaults
├── __tests__/
│   └── PolicyMatchingService.test.ts  # Comprehensive test suite
└── index.ts               # Public API exports
```

## API Reference

### PolicyMatchingService

#### `getPolicyMatches(userProfile, policies, options?)`

Returns a ranked list of policy matches for the given user profile.

**Parameters:**
- `userProfile: UserProfile` - The user's profile data
- `policies: Policy[]` - Array of available policies
- `options?: MatchingOptions` - Optional filtering and configuration
  - `category?: PolicyCategory` - Filter by specific category
  - `includeInactive?: boolean` - Include inactive policies (default: false)
  - `maxResults?: number` - Maximum number of results (default: 20)
  - `minScore?: number` - Minimum score threshold (default: 0)

**Returns:**
- `PolicyMatch[]` - Array of matched policies with scores and reasons

### PolicyMatch

Each match includes:
- `policy: Policy` - The matched policy
- `score: number` - Overall match score (0-100)
- `scoreBreakdown: object` - Individual scores for each criterion
- `matchReasons: string[]` - Human-readable reasons for the match

## Development

```bash
# Build the project
npm run build

# Run linter
npm run lint

# Format code
npm run format
```

## License

MIT