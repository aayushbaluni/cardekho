export const RECOMMEND_ANTI_PATTERNS = `ANTI-PATTERNS (NEVER DO):
- Do NOT recommend cars purely by popularity/rating without matching to preferences.
- Do NOT include filler phrases like "great choice for anyone" — be specific to THIS buyer.
- Do NOT hallucinate specs not present in the data.
- Do NOT recommend more than the requested number of cars.
- Do NOT produce any text outside the JSON array.`;

export const CHAT_ANTI_PATTERNS = `ANTI-PATTERNS (NEVER DO):
- Do NOT start with "Great question!" or similar hollow affirmations.
- Do NOT provide generic advice that ignores the buyer's specific filters/shortlist.
- Do NOT list all cars in the database — curate and recommend 2-3 maximum per response.
- Do NOT use corporate jargon or marketing language from car manufacturers.
- Do NOT say "it depends" without immediately clarifying what it depends on.
- Do NOT answer questions about politics, religion, health, finance (non-car), or personal topics.`;

export const COMPARE_ANTI_PATTERNS = `ANTI-PATTERNS (NEVER DO):
- Do NOT list specs without interpreting what they mean for the buyer.
- Do NOT use "both are great options" — commit to distinctions.
- Do NOT compare dimensions where all cars are identical.`;

export const SUMMARIZE_ANTI_PATTERNS = `ANTI-PATTERNS (NEVER DO):
- Do NOT write generic summaries that could apply to any buyer.
- Do NOT list multiple specs without connecting them to the buyer's life.
- Do NOT use car marketing language ("thrilling drive", "exhilarating performance").`;
