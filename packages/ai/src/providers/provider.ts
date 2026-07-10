export interface AIProviderRequest {
  systemPrompt: string;
  developerPrompt: string;
  examples: string;
  userPayload: string;
}

export interface AIProviderResponse {
  rawText: string;
  latencyMs: number;
  tokensIn: number | null;
  tokensOut: number | null;
  provider: string;
  model: string;
}

export interface AIProvider {
  generate(request: AIProviderRequest): Promise<AIProviderResponse>;
}
