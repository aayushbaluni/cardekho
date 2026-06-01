/**
 * Test the LangChain model factory + classify chain.
 * Run with: npx tsx scripts/test-agent.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { createModel } from "../lib/agents/model";

async function testAgent() {
  console.log("Testing LangChain AzureChatOpenAI model factory...\n");

  try {
    const model = createModel({ temperature: 0.1, maxTokens: 100 });

    const response = await model.invoke([
      { role: "system", content: "You are a test assistant. Respond with exactly: LANGCHAIN_OK" },
      { role: "user", content: "Test" },
    ]);

    console.log(`Response: ${response.content}`);
    console.log("\n✅ LangChain model factory works!");
  } catch (error: any) {
    console.error(`Failed: ${error.message}`);
    if (error.message.includes("instance")) {
      console.error("\nHint: The endpoint format may not match what LangChain expects.");
      console.error("Current endpoint:", process.env.AZURE_OPENAI_ENDPOINT);
    }
    process.exit(1);
  }
}

testAgent();
