import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface LlmGenerationOptions {
  isRegenerate?: boolean;
  systemInstruction?: string;
}

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);

  constructor(private readonly configService: ConfigService) {}

  private get geminiApiKey(): string | null {
    const key = this.configService.get<string>('GEMINI_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get groqApiKey(): string | null {
    const key = this.configService.get<string>('GROQ_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get openRouterApiKey(): string | null {
    const key = this.configService.get<string>('OPENROUTER_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get huggingFaceApiKey(): string | null {
    const key = this.configService.get<string>('HUGGINGFACE_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get ollamaBaseUrl(): string {
    const url = this.configService.get<string>('OLLAMA_BASE_URL');
    return url && url.trim().length > 0 ? url.trim() : 'http://localhost:11434';
  }

  private get ollamaModel(): string {
    const model = this.configService.get<string>('OLLAMA_MODEL');
    return model && model.trim().length > 0 ? model.trim() : 'llama3.1';
  }

  /**
   * Cleans model output by stripping markdown code fences and parsing json object.
   */
  parseModelJsonResponse<T = any>(rawText: string): T {
    if (!rawText || typeof rawText !== 'string') {
      throw new Error('Empty response from model');
    }

    let cleaned = rawText
      .replace(/```(?:json)?/gi, '')
      .replace(/```/g, '')
      .trim();

    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Parsed response is not a valid JSON object');
    }

    return parsed as T;
  }

  /**
   * Generates JSON response using a 5-layer fallback chain:
   * Gemini -> Groq -> OpenRouter -> Hugging Face -> Ollama
   */
  async generateJson<T = any>(
    prompt: string,
    options: LlmGenerationOptions = {},
  ): Promise<T> {
    const {
      isRegenerate = false,
      systemInstruction = 'You are an expert academic advisor. Output ONLY valid JSON matching the requested schema with no markdown or extra commentary.',
    } = options;

    // 1. Gemini
    try {
      this.logger.log('Attempting generation with Layer 1 (Gemini)...');
      const result = await this.callGemini<T>(prompt, isRegenerate, systemInstruction);
      this.logger.log('Successfully generated via Gemini');
      return result;
    } catch (geminiErr: any) {
      this.logger.warn(
        `Layer 1 (Gemini) failed: ${geminiErr?.message || geminiErr}. Attempting Layer 2 (Groq)...`,
      );
    }

    // 2. Groq
    try {
      this.logger.log('Attempting generation with Layer 2 (Groq)...');
      const result = await this.callGroq<T>(prompt, isRegenerate, systemInstruction);
      this.logger.log('Successfully generated via Groq');
      return result;
    } catch (groqErr: any) {
      this.logger.warn(
        `Layer 2 (Groq) failed: ${groqErr?.message || groqErr}. Attempting Layer 3 (OpenRouter)...`,
      );
    }

    // 3. OpenRouter
    try {
      this.logger.log('Attempting generation with Layer 3 (OpenRouter)...');
      const result = await this.callOpenRouter<T>(prompt, isRegenerate, systemInstruction);
      this.logger.log('Successfully generated via OpenRouter');
      return result;
    } catch (openRouterErr: any) {
      this.logger.warn(
        `Layer 3 (OpenRouter) failed: ${openRouterErr?.message || openRouterErr}. Attempting Layer 4 (Hugging Face)...`,
      );
    }

    // 4. Hugging Face
    try {
      this.logger.log('Attempting generation with Layer 4 (Hugging Face)...');
      const result = await this.callHuggingFace<T>(prompt, isRegenerate, systemInstruction);
      this.logger.log('Successfully generated via Hugging Face');
      return result;
    } catch (hfErr: any) {
      this.logger.warn(
        `Layer 4 (Hugging Face) failed: ${hfErr?.message || hfErr}. Attempting Layer 5 (Ollama)...`,
      );
    }

    // 5. Ollama
    try {
      this.logger.log('Attempting generation with Layer 5 (Ollama)...');
      const result = await this.callOllama<T>(prompt, isRegenerate, systemInstruction);
      this.logger.log('Successfully generated via Ollama');
      return result;
    } catch (ollamaErr: any) {
      this.logger.error(
        `Layer 5 (Ollama) failed: ${ollamaErr?.message || ollamaErr}. All 5 LLM providers failed.`,
      );
      throw new Error(
        `All 5 LLM providers failed to generate valid response: ${ollamaErr?.message || ollamaErr}`,
      );
    }
  }

  private async callGemini<T>(
    prompt: string,
    isRegenerate: boolean,
    systemInstruction: string,
  ): Promise<T> {
    const apiKey = this.geminiApiKey;
    if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

    const genAI = new GoogleGenerativeAI(apiKey);
    const candidateModels = ['gemini-flash-latest', 'gemini-3.8-flash'];

    let lastError = '';
    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: systemInstruction || undefined,
          generationConfig: {
            temperature: isRegenerate ? 0.85 : 0.7,
            responseMimeType: 'application/json',
          },
        });

        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('Gemini API call timed out after 15s')), 15000);
        });

        const result = await Promise.race([model.generateContent(prompt), timeoutPromise]);
        const response = await (result as any).response;
        const text = response.text();
        return this.parseModelJsonResponse<T>(text);
      } catch (err: any) {
        lastError = err?.message || String(err);
      }
    }

    throw new Error(`Gemini failed: ${lastError}`);
  }

  private async callGroq<T>(
    prompt: string,
    isRegenerate: boolean,
    systemInstruction: string,
  ): Promise<T> {
    const apiKey = this.groqApiKey;
    if (!apiKey) throw new Error('GROQ_API_KEY not configured');

    const candidateModels = [
      'openai/gpt-oss-120b',
      'openai/gpt-oss-20b',
      'qwen/qwen3.8-27b',
    ];

    let lastError = '';
    for (const modelName of candidateModels) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: modelName,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: prompt },
              ],
              temperature: isRegenerate ? 0.85 : 0.7,
              response_format: { type: 'json_object' },
            }),
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          lastError = `Model ${modelName} failed (${response.status}): ${errorText}`;
          continue;
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        return this.parseModelJsonResponse<T>(content);
      } catch (err: any) {
        lastError = err?.message || String(err);
      } finally {
        clearTimeout(timeout);
      }
    }

    throw new Error(`All Groq candidate models failed: ${lastError}`);
  }

  private async callOpenRouter<T>(
    prompt: string,
    isRegenerate: boolean,
    systemInstruction: string,
  ): Promise<T> {
    const apiKey = this.openRouterApiKey;
    if (!apiKey) throw new Error('OPENROUTER_API_KEY not configured');

    const candidateModels = [
      'meta-llama/llama-3.2-3b-instruct',
      'qwen/qwen-2.5-7b-instruct',
      'meta-llama/llama-3.1-8b-instruct',
      'mistralai/mistral-7b-instruct',
    ];

    let lastError = '';
    for (const model of candidateModels) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(
          'https://openrouter.ai/api/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: prompt },
              ],
              temperature: isRegenerate ? 0.85 : 0.7,
            }),
            signal: controller.signal,
          },
        );

        if (response.status === 429) {
          lastError = `OpenRouter rate limited (429) for model ${model}`;
          this.logger.warn(lastError);
          continue;
        }

        if (!response.ok) {
          const errorText = await response.text();
          lastError = `OpenRouter model ${model} failed (${response.status}): ${errorText}`;
          continue;
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        return this.parseModelJsonResponse<T>(content);
      } catch (err: any) {
        lastError = err?.message || String(err);
      } finally {
        clearTimeout(timeout);
      }
    }

    throw new Error(`OpenRouter generation failed: ${lastError}`);
  }

  private async callHuggingFace<T>(
    prompt: string,
    isRegenerate: boolean,
    systemInstruction: string,
  ): Promise<T> {
    const apiKey = this.huggingFaceApiKey;
    if (!apiKey) throw new Error('HUGGINGFACE_API_KEY not configured');

    const url = 'https://router.huggingface.co/hf-inference/v1/chat/completions';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'meta-llama/Llama-3.2-3B-Instruct',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt },
          ],
          temperature: isRegenerate ? 0.85 : 0.7,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Hugging Face inference failed (${response.status}): ${errorText}`,
        );
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      return this.parseModelJsonResponse<T>(content);
    } finally {
      clearTimeout(timeout);
    }
  }

  private async callOllama<T>(
    prompt: string,
    isRegenerate: boolean,
    systemInstruction: string,
  ): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(`${this.ollamaBaseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.ollamaModel,
          system: systemInstruction,
          prompt,
          stream: false,
          format: 'json',
          options: {
            temperature: isRegenerate ? 0.85 : 0.7,
          },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama failed (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      if (!data?.response) {
        throw new Error('Ollama returned empty response');
      }

      return this.parseModelJsonResponse<T>(data.response);
    } finally {
      clearTimeout(timeout);
    }
  }
}
