import pick from 'lodash.pick';

type Class<T> = new () => T;

export function pickDtoFields<T extends object>(
  dtoClass: Class<T>,
  obj: Record<string, unknown>,
): T {
  const dtoKeys = Object.keys(new dtoClass()) as (keyof T)[];

  // Pick only the fields that exist in obj
  const picked = pick(obj, dtoKeys) as T;

  // Check if any DTO field is missing
  const missingKeys = dtoKeys.filter((key) => !(key in picked));
  if (missingKeys.length > 0) {
    throw new Error(
      `Missing required fields for ${dtoClass.name}: ${missingKeys.join(', ')}`,
    );
  }

  return picked;
}
