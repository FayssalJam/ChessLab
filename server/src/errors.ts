// Refus prévu par le contrat HTTP. Le code est public, jamais le contenu envoyé.
export class ApiError extends Error {
  status: number;
  details: object;
  constructor(status: number, code: string, details = {}) {
    super(code);
    this.status = status;
    this.details = details;
  }
}

export function exactly(body: unknown, keys: string[]): asserts body is Record<string, any> {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).length !== keys.length || !keys.every(key => Object.hasOwn(body, key))) {
    throw new ApiError(422, 'INVALID_INPUT');
  }
}

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);
