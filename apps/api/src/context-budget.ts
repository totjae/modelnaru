import { ProviderParameterValidationError } from './provider-parameter-policy.js';
import type { ChatProviderRuntime } from './chat-provider.service.js';

export function estimateInput(
  systemPrompt: string,
  messages: Array<{ content: string; role?: string }>,
): number {
  return (
    Buffer.byteLength(
      JSON.stringify({
        systemPrompt,
        messages: messages.map(({ content, role }) => ({
          role: role ?? 'user',
          content,
        })),
      }),
      'utf8',
    ) +
    messages.length * 64 +
    1_024
  );
}

export function contextBudget(
  runtime: Pick<
    ChatProviderRuntime,
    'contextWindow' | 'maxOutputTokens' | 'imageTokenEstimate'
  >,
  requestedWindow: number,
  requestedOutput?: number,
  imageCount = 0,
  imageTokenEstimate = 4096,
) {
  const window = Math.min(requestedWindow, runtime.contextWindow ?? 16_384);
  if (
    requestedOutput !== undefined &&
    (!Number.isInteger(requestedOutput) ||
      requestedOutput < 1 ||
      requestedOutput > 131_072 ||
      (runtime.maxOutputTokens !== null &&
        requestedOutput > runtime.maxOutputTokens))
  ) {
    throw new ProviderParameterValidationError(
      'Maximum output exceeds the selected model limit.',
    );
  }
  const output =
    requestedOutput ?? Math.min(runtime.maxOutputTokens ?? 8_192, 8_192);
  if (
    !Number.isInteger(imageTokenEstimate) ||
    imageTokenEstimate < 1024 ||
    imageTokenEstimate > 2147483647
  )
    throw new ProviderParameterValidationError(
      'Invalid conversation image token reservation.',
    );
  const input =
    window -
    output -
    Math.max(1_024, Math.ceil(window * 0.1)) -
    imageCount * imageTokenEstimate;
  return { input, output, window };
}
