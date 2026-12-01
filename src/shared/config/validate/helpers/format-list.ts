/** "a", "b": how messages list names. */
export function formatList(values: readonly string[]): string {
  return values.map((value) => `"${value}"`).join(', ');
}
