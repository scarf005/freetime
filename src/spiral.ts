export type Point = {
  value: number
  x: number
  y: number
  prime: boolean
}

export type Diagonal = "none" | "rising" | "square-ray"

export const MAX_SIDE = 201
export const MAX_START = 10_000

export const primeSieve = (limit: number): Uint8Array => {
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError("The limit must be a nonnegative integer")
  }
  const primes = new Uint8Array(limit + 1).fill(1)
  primes[0] = primes[1] = 0
  for (let divisor = 2; divisor * divisor <= limit; divisor++) {
    if (!primes[divisor]) continue
    for (
      let multiple = divisor * divisor;
      multiple <= limit;
      multiple += divisor
    ) {
      primes[multiple] = 0
    }
  }
  return primes
}

export const createSpiral = ({
  side,
  start,
}: {
  side: number
  start: number
}): Point[] => {
  if (
    !Number.isInteger(side) ||
    side < 1 ||
    side > MAX_SIDE ||
    side % 2 === 0
  ) {
    throw new RangeError(
      `The side must be an odd integer from 1 to ${MAX_SIDE}`,
    )
  }
  if (!Number.isInteger(start) || start < 1 || start > MAX_START) {
    throw new RangeError(`The start must be an integer from 1 to ${MAX_START}`)
  }
  const primes = primeSieve(start + side * side - 1)
  const points: Point[] = [{ value: start, x: 0, y: 0, prime: !!primes[start] }]
  const directions = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ]
  let x = 0
  let y = 0
  let length = 1
  while (points.length < side * side) {
    for (let direction = 0; direction < directions.length; direction++) {
      const [dx, dy] = directions[direction]
      for (let step = 0; step < length && points.length < side * side; step++) {
        x += dx
        y += dy
        const value = start + points.length
        points.push({ value, x, y, prime: !!primes[value] })
      }
      if (direction % 2) length++
    }
  }
  return points
}

export const onDiagonal = ({ x, y }: Point, diagonal: Diagonal): boolean =>
  diagonal === "rising"
    ? x === -y
    : diagonal === "square-ray"
      ? x === y && x >= 0
      : false

export const shuffleMarks = (marks: boolean[], seed: number): boolean[] => {
  const shuffled = [...marks]
  let state = seed >>> 0 || 1
  for (let index = shuffled.length - 1; index > 0; index--) {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    const other = Math.floor(((state >>> 0) / 2 ** 32) * (index + 1))
    ;[shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]]
  }
  return shuffled
}

export const shuffleWithinParity = (
  points: Point[],
  seed: number,
): boolean[] => {
  const shuffled = points.map(({ prime }) => prime)
  for (const parity of [0, 1]) {
    const indices = points.flatMap(({ value }, index) =>
      value % 2 === parity ? [index] : [],
    )
    const marks = shuffleMarks(
      indices.map((index) => points[index].prime),
      seed + parity + 1,
    )
    indices.forEach((index, position) => (shuffled[index] = marks[position]))
  }
  return shuffled
}

export const factorize = (value: number): number[] => {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError("The number must be a positive safe integer")
  }
  const factors: number[] = []
  for (let divisor = 2; divisor * divisor <= value; divisor++) {
    while (value % divisor === 0) {
      factors.push(divisor)
      value /= divisor
    }
  }
  if (value > 1) factors.push(value)
  return factors
}
