/// <reference lib="deno.ns" />

import { choose, primeStreak } from "../explore.ts"
import {
  createSpiral,
  factorize,
  MAX_SIDE,
  MAX_START,
  onDiagonal,
  primeSieve,
  shuffleMarks,
  shuffleWithinParity,
} from "./spiral.ts"

const assert = (condition: boolean, message: string) => {
  if (!condition) throw new Error(message)
}

const equal = (actual: unknown, expected: unknown) =>
  assert(
    JSON.stringify(actual) === JSON.stringify(expected),
    `${actual} != ${expected}`,
  )

const trialPrime = (value: number): boolean => {
  if (value < 2) return false
  for (let divisor = 2; divisor * divisor <= value; divisor++) {
    if (value % divisor === 0) return false
  }
  return true
}

Deno.test("sieve agrees with trial division over the entire UI range", () => {
  const limit = MAX_START + MAX_SIDE ** 2 - 1
  const sieve = primeSieve(limit)
  for (let value = 0; value <= limit; value++) {
    assert(
      !!sieve[value] === trialPrime(value),
      `Incorrect primality at ${value}`,
    )
  }
  equal([...primeSieve(0)], [0])
  equal([...primeSieve(1)], [0, 0])
})

Deno.test("first ring starts right and turns counterclockwise", () => {
  equal(
    createSpiral({ side: 3, start: 41 }).map((
      { value, x, y },
    ) => [value, x, y]),
    [
      [41, 0, 0],
      [42, 1, 0],
      [43, 1, -1],
      [44, 0, -1],
      [45, -1, -1],
      [46, -1, 0],
      [47, -1, 1],
      [48, 0, 1],
      [49, 1, 1],
    ],
  )
})

Deno.test("all supported sizes cover a square exactly once, including shifted ranges", () => {
  for (const side of [1, 3, 11, 21, 41, 101, MAX_SIDE]) {
    for (const start of [1, 41, MAX_START]) {
      const points = createSpiral({ side, start })
      equal(points.length, side * side)
      equal(new Set(points.map(({ x, y }) => `${x},${y}`)).size, side * side)
      for (const [index, point] of points.entries()) {
        equal(point.value, start + index)
        equal(point.value & 1, (point.x + point.y + start) & 1)
        assert(
          Math.max(Math.abs(point.x), Math.abs(point.y)) <= side / 2,
          "Outside square",
        )
      }
    }
  }
})

Deno.test("the square ray and the 41 diagonal match their polynomial identities", () => {
  const ordinary = createSpiral({ side: 101, start: 1 })
  const squares = ordinary.filter(({ x, y }) => x === y && x > 0)
  equal(squares.length, 50)
  for (const point of squares) {
    equal(point.value, (2 * point.x + 1) ** 2)
    equal(point.prime, false)
  }
  const diagonal = createSpiral({ side: 41, start: 41 }).filter((point) =>
    onDiagonal(point, "rising")
  )
  equal(diagonal.length, 41)
  equal(diagonal.filter(({ prime }) => prime).length, 40)
  equal(diagonal.filter(({ prime }) => !prime).map(({ value }) => value), [
    1681,
  ])
  for (const { value, x } of diagonal) equal(value, 4 * x * x - 2 * x + 41)
})

Deno.test("shuffling preserves mark count, seed reproducibility, and input", () => {
  const marks = createSpiral({ side: 41, start: 41 }).map(({ prime }) => prime)
  const original = [...marks]
  const shuffled = shuffleMarks(marks, 7)
  equal(shuffled.filter(Boolean).length, marks.filter(Boolean).length)
  equal(shuffled, shuffleMarks(marks, 7))
  equal(marks, original)
  assert(
    JSON.stringify(shuffled) !== JSON.stringify(shuffleMarks(marks, 8)),
    "Seeds are identical",
  )
  equal(shuffleMarks([], 0), [])
  equal(shuffleMarks([true], 0), [true])
  equal(shuffleMarks([false, false, false], 1), [false, false, false])
})

Deno.test("factorization reconstructs values and only emits primes", () => {
  equal(factorize(1), [])
  equal(factorize(1681), [41, 41])
  equal(factorize(10201), [101, 101])
  for (let value = 2; value <= 2000; value++) {
    const factors = factorize(value)
    equal(factors.reduce((product, factor) => product * factor, 1), value)
    assert(factors.every(trialPrime), `Composite factor of ${value}`)
  }
})

Deno.test("parity-preserving shuffles retain both class counts and are reproducible", () => {
  for (const side of [1, 11, 41]) {
    for (const start of [1, 2, 41]) {
      const points = createSpiral({ side, start })
      const shuffled = shuffleWithinParity(points, 7)
      equal(shuffled, shuffleWithinParity(points, 7))
      for (const parity of [0, 1]) {
        const indices = points.flatMap((point, index) =>
          point.value % 2 === parity ? [index] : []
        )
        equal(
          indices.filter((index) => shuffled[index]).length,
          indices.filter((index) => points[index].prime).length,
        )
      }
      assert(
        points.every((point) => point.prime === trialPrime(point.value)),
        "Input mutated",
      )
    }
  }
})

Deno.test("invalid sizes, offsets, sieve bounds, and factorization inputs are rejected", () => {
  const rejects = (run: () => unknown) => {
    try {
      run()
    } catch (error) {
      assert(error instanceof RangeError, "Wrong error type")
      return
    }
    throw new Error("Invalid input was accepted")
  }
  for (const side of [-1, 0, 2, 3.5, MAX_SIDE + 2, NaN, Infinity]) {
    rejects(() => createSpiral({ side, start: 1 }))
  }
  for (const start of [-1, 0, 1.5, MAX_START + 1, NaN, Infinity]) {
    rejects(() => createSpiral({ side: 3, start }))
  }
  for (const limit of [-1, 1.5, NaN, Infinity]) rejects(() => primeSieve(limit))
  for (const value of [0, -1, 1.5, NaN, Infinity]) {
    rejects(() => factorize(value))
  }
  for (const constant of [0, -1, 1.5, MAX_START + 1, NaN, Infinity]) {
    rejects(() => primeStreak(constant))
  }
  rejects(() => choose(-1, 0))
  rejects(() => choose(5, 1.5))
  rejects(() => choose(Infinity, 1))
})

Deno.test("polynomial streaks end at the expected composite boundaries", () => {
  equal(primeStreak(1), 0)
  equal(primeStreak(2), 1)
  equal(primeStreak(3), 2)
  equal(primeStreak(5), 4)
  equal(primeStreak(11), 10)
  equal(primeStreak(17), 16)
  equal(primeStreak(41), 40)
  equal(primeStreak(97), 1)
})

Deno.test("binomial coefficients satisfy boundary, symmetry, and sampling normalization", () => {
  assert(choose(0, 0) === 1n, "Empty choice")
  assert(choose(5, 2) === 10n, "Known coefficient")
  assert(choose(5, -1) === 0n && choose(5, 6) === 0n, "Impossible choices")
  assert(choose(256, 40) === choose(256, 216), "Binomial symmetry")
  assert(choose(41, 20) === choose(40, 19) + choose(40, 20), "Pascal identity")
  const total = [0, 1, 2, 3].reduce(
    (sum, marked) => sum + choose(4, marked) * choose(6, 3 - marked),
    0n,
  )
  assert(total === choose(10, 3), "Sampling probabilities do not normalize")
})
