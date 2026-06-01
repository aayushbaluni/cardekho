import { AzureChatOpenAI } from "@langchain/openai";

function parseEndpoint(endpoint: string | undefined): {
  instanceName?: string;
  baseURL?: string;
} {
  if (!endpoint) return {};

  // Standard Azure OpenAI format: https://{instance}.openai.azure.com
  const standardMatch = endpoint.match(/https:\/\/(.+?)\.openai\.azure\.com/);
  if (standardMatch) {
    return { instanceName: standardMatch[1] };
  }

  // Azure AI Services format: https://{resource}.services.ai.azure.com/openai/deployments/{model}
  // Strip the /openai/deployments/{model} suffix to get the base
  const aiServicesMatch = endpoint.match(/^(https:\/\/.+?\.services\.ai\.azure\.com)/);
  if (aiServicesMatch) {
    return { baseURL: `${aiServicesMatch[1]}/openai/deployments` };
  }

  // Fallback: try as instance name
  return { instanceName: endpoint.replace("https://", "").split(".")[0] };
}

export function createModel(config?: { temperature?: number; maxTokens?: number }) {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT || "";
  const { instanceName, baseURL } = parseEndpoint(endpoint);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modelConfig: Record<string, any> = {
    azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "gpt-4o",
    azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY || "",
    azureOpenAIApiVersion: process.env.AZURE_OPENAI_API_VERSION || "2024-08-01-preview",
    temperature: config?.temperature ?? 0.3,
    maxTokens: config?.maxTokens ?? 1024,
  };

  if (baseURL) {
    modelConfig.configuration = {
      baseURL,
      defaultQuery: { "api-version": process.env.AZURE_OPENAI_API_VERSION || "2024-08-01-preview" },
      defaultHeaders: { "api-key": process.env.AZURE_OPENAI_API_KEY || "" },
    };
  } else if (instanceName) {
    modelConfig.azureOpenAIApiInstanceName = instanceName;
  }

  return new AzureChatOpenAI(modelConfig);
}
