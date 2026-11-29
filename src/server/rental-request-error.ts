import "server-only";
export class RentalRequestError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
