/**
 * Domain error thrown when a requested resource does not exist.
 * Caught by the global error handler in `app.ts` and mapped to a 404 response.
 */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}
