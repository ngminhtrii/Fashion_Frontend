/**
 * Remove all whitespace characters (spaces, tabs, newlines).
 * Use for email/password inputs before submit.
 */
export function clearWhitespace(value: string): string {
  return value.replace(/\s/g, "");
}
