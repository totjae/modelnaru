// Existing stored model defaults remain readable; reasoning controls live in chat.
export type ModelReasoningConfig =
  | { mode: 'unsupported' }
  | {
      mode: 'openai-effort';
      options: string[];
      allowSampling: boolean;
      tokenParameter: 'auto' | 'max_tokens' | 'max_completion_tokens';
    }
  | { mode: 'gemini-level' | 'anthropic-adaptive'; options: string[] }
  | {
      mode: 'gemini-budget' | 'anthropic-budget';
      minimum: number;
      maximum: number;
    };
