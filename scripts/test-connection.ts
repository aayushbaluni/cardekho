/**
 * Quick test script to verify Azure OpenAI connection.
 * Run with: npx tsx scripts/test-connection.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });

async function testConnection() {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "gpt-4o";
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-08-01-preview";

  console.log("Testing Azure OpenAI connection...");
  console.log(`Endpoint: ${endpoint}`);
  console.log(`Deployment: ${deploymentName}`);
  console.log(`API Version: ${apiVersion}`);
  console.log(`API Key: ${apiKey ? apiKey.slice(0, 8) + "..." : "MISSING"}`);
  console.log("");

  if (!endpoint || !apiKey) {
    console.error("ERROR: Missing AZURE_OPENAI_ENDPOINT or AZURE_OPENAI_API_KEY");
    process.exit(1);
  }

  const url = `${endpoint}/openai/deployments/${deploymentName}/chat/completions?api-version=${apiVersion}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: "You are a test assistant. Respond with exactly: CONNECTION_OK" },
          { role: "user", content: "Test" },
        ],
        max_tokens: 20,
        temperature: 0,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`HTTP ${response.status}: ${response.statusText}`);
      console.error(`Response: ${errorBody}`);
      process.exit(1);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    console.log(`Response: ${content}`);
    console.log("\n✅ Azure OpenAI connection successful!");
    console.log(`Model: ${data.model}`);
    console.log(`Tokens used: ${data.usage?.total_tokens}`);
  } catch (error: any) {
    console.error(`Connection failed: ${error.message}`);
    process.exit(1);
  }
}

testConnection();
