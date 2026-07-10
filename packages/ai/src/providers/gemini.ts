import type {
  AIProvider,
  AIProviderRequest,
  AIProviderResponse
} from "./provider.js";
import { performance } from "node:perf_hooks";

export class GeminiProvider implements AIProvider {
  async generate(_request: AIProviderRequest): Promise<AIProviderResponse> {
    const start = performance.now();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    // In a real implementation, we would use the official Gemini SDK here.
    // For LM-015, we are establishing the abstraction layer.
    // The focus is on the mock provider.

    // Example of what the call would look like:
    // const genAI = new GoogleGenAI({ apiKey });
    // const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    // const result = await model.generateContent([request.systemPrompt, ...]);

    const end = performance.now();

    return {
      rawText: "[]",
      latencyMs: end - start,
      tokensIn: 0,
      tokensOut: 0,
      provider: "gemini",
      model: "gemini-1.5-flash"
    };
  }
}
