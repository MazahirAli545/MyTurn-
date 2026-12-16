// Shared utilities. Kept minimal; grows with real needs only.
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}
