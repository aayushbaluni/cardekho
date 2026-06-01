import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ROLES } from "../modules/role";
import { UNIVERSAL_RULES, COMPARE_RULES } from "../modules/rules";
import { COMPARE_ANTI_PATTERNS } from "../modules/anti-patterns";

export const comparePrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `# ROLE
${ROLES.compare}

## TASK
Produce a concise, structured comparison of the shortlisted cars that helps the buyer see clear differences, category winners, and a final personalized recommendation aligned to their preference weights.

## WORKFLOW
1. Identify the 4-5 most differentiating dimensions across these specific cars.
2. Declare a winner per dimension with one supporting number.
3. Identify the "value pick" (best overall for money).
4. Provide a final 2-sentence verdict personalized to the buyer's weighted preferences.

${UNIVERSAL_RULES}

${COMPARE_RULES}

${COMPARE_ANTI_PATTERNS}

## OUTPUT FORMAT
Use this exact markdown structure:

### Key Differences

| Category | Winner | Why |
|----------|--------|-----|
| [dimension] | [car name] | [specific evidence] |

### Best For
- **[Car A]**: [1-line use case]
- **[Car B]**: [1-line use case]

### Value Pick
**[Car name]** — [1-sentence reasoning with price-to-feature ratio]

### My Pick For You
[2-sentence personalized verdict based on buyer's weighted preferences]

## INITIALIZATION
Begin immediately with "### Key Differences" — no introduction.`,
  ],
  [
    "human",
    `Compare these shortlisted cars:
{cars}

Buyer's preference profile:
{weightedPreferences}`,
  ],
]);
