/// <reference lib="deno.ns" />

import { MAX_START, primeSieve } from "./src/spiral.ts"

export const choose = (total: number, count: number): bigint => {
  if (
    !Number.isSafeInteger(total) || !Number.isSafeInteger(count) || total < 0
  ) {
    throw new RangeError(
      "Binomial arguments must be safe integers with a nonnegative total",
    )
  }
  if (count < 0 || count > total) return 0n
  let result = 1n
  for (let index = 1; index <= Math.min(count, total - count); index++) {
    result = result * BigInt(total - index + 1) / BigInt(index)
  }
  return result
}

export const primeStreak = (constant: number): number => {
  if (!Number.isInteger(constant) || constant < 1 || constant > MAX_START) {
    throw new RangeError(
      `The constant must be an integer from 1 to ${MAX_START}`,
    )
  }
  let n = 0
  while (true) {
    const value = n * n + n + constant
    if (value < 2) return n
    for (let divisor = 2; divisor * divisor <= value; divisor++) {
      if (value % divisor === 0) return n
    }
    n++
  }
}

if (import.meta.main) {
  const radius = 20
  const primes = primeSieve(MAX_START + 4 * radius ** 2 + 2 * radius)
  const ranked = Array.from({ length: MAX_START }, (_, index) => {
    const start = index + 1
    let count = 0
    for (let x = -radius; x <= radius; x++) {
      count += primes[4 * x * x - 2 * x + start]
    }
    return { start, count }
  }).sort((left, right) => right.count - left.count || left.start - right.start)
  console.log(
    "41-cell rising diagonal; all center numbers from 1 through 10,000:",
  )
  console.table(ranked.slice(0, 8))

  const lucky = Array.from({ length: MAX_START - 1 }, (_, index) => index + 2)
    .filter((constant) =>
      primes[constant] && primeStreak(constant) === constant - 1
    )
  console.log(
    "Constants c with n² + n + c prime for every n = 0, …, c − 2:",
    lucky,
  )
  console.log("Search range for c: 2 through 10,000.")

  console.log("Roots of n² + n + 41 modulo each prime up to 41:")
  for (let p = 2; p <= 41; p++) {
    if (!primes[p]) continue
    const roots = Array.from({ length: p }, (_, n) => n).filter((n) =>
      (n * n + n + 41) % p === 0
    )
    console.log(`mod ${p}: ${roots.length ? roots.join(", ") : "none"}`)
  }

  console.log(
    "Uniform-placement model for a fixed 41-cell line with 256 marks:",
  )
  for (const total of [1681, 841]) {
    const numerator = choose(256, 40) * choose(total - 256, 1) + choose(256, 41)
    const probability = Number(numerator) / Number(choose(total, 41))
    console.log(
      `${total} eligible positions: expected ${
        41 * 256 / total
      } marks; P(at least 40) = ${probability}`,
    )
  }
  console.log(
    "841 restricts the shuffle to odd numbers; all 256 primes in this range are odd.",
  )
  let eligible = Array.from({ length: 1681 }, (_, index) => index + 41)
  console.log("Progressively exclude multiples of primes below 41:")
  for (let p = 2; p < 41; p++) {
    if (!primes[p]) continue
    eligible = eligible.filter((value) => value % p !== 0)
    const total = eligible.length
    const numerator = choose(256, 40) * choose(total - 256, 1) + choose(256, 41)
    console.log(
      `through ${p}: ${total} eligible positions; expected ${
        41 * 256 / total
      } marks; P(at least 40) = ${
        Number(numerator) / Number(choose(total, 41))
      }`,
    )
  }
  console.log(
    "Surviving composites:",
    eligible.filter((value) => !primes[value]),
  )
}
