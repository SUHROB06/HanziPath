/** Han characters only. Punctuation and latin letters are not stroke-order items. */
export function hanCharacters(value: string): string[] {
  return Array.from(value).filter(char => /\p{Script=Han}/u.test(char))
}
