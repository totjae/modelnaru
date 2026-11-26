import { csrfToken } from './client-auth';

const messages: Record<string, string> = {
  CHAT_COMPARISON_SELECTION_REQUIRED:
    '비교 결과에서 계속 대화할 답변을 먼저 선택하세요.',
  CHAT_IMAGE_MODEL_UNSUPPORTED: '두 모델 모두 이미지 입력을 지원해야 합니다.',
  CHAT_WEB_SEARCH_MODEL_UNSUPPORTED:
    '두 모델 모두 현재 웹 검색 설정을 지원해야 합니다.',
  CHAT_EXPORT_TOO_LARGE: '대화가 내보내기 크기 제한을 초과했습니다.',
  CHAT_EXPORT_BUSY: '내보내기 시간이 초과됐습니다. 잠시 후 다시 시도하세요.',
  TEMPLATE_CONFLICT:
    '템플릿이 변경되었습니다. 목록을 새로고침한 뒤 다시 선택하세요.',
  TEMPLATE_PREVIEW_CHANGED:
    '모델이나 적용 설정이 변경되었습니다. 다시 미리보기하세요.',
  TEMPLATE_INPUT_INVALID:
    '템플릿 입력 범위와 직접 설정/해제 중복을 확인하세요.',
  CHAT_PARAMETER_INVALID:
    '설정값이 모델 지원 범위를 벗어납니다. 최대 출력 토큰과 모델 한도를 확인하세요.',
  CHAT_PRINCIPAL_BUSY:
    '다른 대화에서 생성 중입니다. 해당 대화를 열어 확인하거나 완료 후 보내세요.',
  CHAT_CONVERSATION_BUSY:
    '이 대화에서 생성 중입니다. 완료하거나 중지한 뒤 변경하세요.',
  CHAT_SERVER_BUSY: '서버가 처리 중입니다. 잠시 후 다시 시도하세요.',
  CHAT_SETTINGS_CONFLICT:
    '다른 화면에서 설정이 바뀌었습니다. 현재 서버 값과 초안을 확인한 뒤 다시 적용하세요.',
  CHAT_SEARCH_BUSY:
    '검색 시간이 초과됐습니다. 더 구체적인 검색어로 다시 시도하세요.',
  CHAT_SEARCH_CONTEXT_TOO_LARGE:
    '메시지가 너무 길어 원문을 한 번에 열 수 없습니다.',
  CHAT_MESSAGE_EDIT_INVALID:
    '현재 경로의 질문만 수정할 수 있습니다. 내용을 변경하고 다시 시도하세요.',
  CHAT_MODEL_CONFLICT:
    '모델 설정이 변경되었습니다. 화면을 새로고침하고 설정을 확인한 뒤 다시 보내세요.',
  CHAT_IDEMPOTENCY_CONFLICT:
    '시작 요청이 충돌했습니다. 대화를 새로고침해 작업 상태를 확인하세요.',
  ACCESS_DAILY_LIMIT_REACHED:
    '오늘 사용할 수 있는 호출 횟수를 모두 사용했습니다.',
  ACCESS_MODEL_FORBIDDEN:
    '선택한 모델 권한이 없습니다. 관리자에게 권한을 요청하세요.',
  FILE_PROCESSING_BUSY: '파일을 처리 중입니다. 준비가 끝난 뒤 다시 시도하세요.',
  FILE_PDF_OCR_UNAVAILABLE:
    '서버에서 OCR을 사용할 수 없습니다. 텍스트 PDF를 사용하거나 관리자에게 문의하세요.',
  FILE_PDF_PAGE_LIMIT:
    'PDF 페이지 수가 서버 제한을 넘었습니다. 파일을 나누어 올리세요.',
  FILE_EXPIRED: '첨부가 만료되었습니다. 원본을 다시 올리세요.',
};

export class ChatApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly conversation?: unknown,
  ) {
    super(
      messages[code] ??
        (status === 401
          ? '세션이 만료되었습니다. 다시 로그인하세요.'
          : status === 403
            ? '이 작업에 대한 권한이 없습니다.'
            : status === 404
              ? '대상에 접근할 수 없습니다. 목록을 새로고침하세요.'
              : '요청을 처리하지 못했습니다. 상태를 확인한 뒤 다시 시도하세요.'),
    );
  }
}

export async function checkedJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      error?: { code?: string; conversation?: unknown };
    };
    throw new ChatApiError(
      response.status,
      body.error?.code ?? 'REQUEST_FAILED',
      body.error?.conversation,
    );
  }
  return response.status === 204
    ? (undefined as T)
    : ((await response.json()) as T);
}

export async function chatApi<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    signal?: AbortSignal;
    key?: string;
  } = {},
): Promise<T> {
  return checkedJson<T>(
    await fetch(path, {
      method: options.method ?? 'GET',
      cache: 'no-store',
      credentials: 'same-origin',
      signal: options.signal ?? null,
      headers: {
        ...(options.method
          ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken() }
          : {}),
        ...(options.key ? { 'Idempotency-Key': options.key } : {}),
      },
      ...(options.body !== undefined
        ? { body: JSON.stringify(options.body) }
        : {}),
    }),
  );
}
