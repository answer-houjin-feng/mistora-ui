export function sizeInPixels(value: number, minimum = 1): number {
  return Number.isFinite(value) ? Math.max(minimum, value) : minimum
}
