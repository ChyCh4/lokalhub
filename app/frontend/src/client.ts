const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:5089';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ProblemDetailsPayload {
  detail?: string;
  title?: string;
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Błąd żądania (HTTP ${response.status}).`;
    try {
      const payload = (await response.json()) as ProblemDetailsPayload;
      if (payload.detail) {
        message = payload.detail;
      } else if (payload.title) {
        message = payload.title;
      }
    } catch {
      // Response body is not JSON; keep default message.
    }

    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}
