// Internal invariants for parallel arrays. A missing cell must never be scored as a blank.
export function defined<T>(value: T | null | undefined): T {
  if (value == null) throw new Error('Missing value in a required position.');
  return value;
}
