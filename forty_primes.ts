import { writeFile } from "node:fs/promises"
import { primeSieve } from "./src/spiral.ts"

const polynomial = (n: number) => n * n + n + 41
const primes = primeSieve(polynomial(40))
const smallPrimes = Array.from({ length: 39 }, (_, index) => index + 2).filter(
  (p) => primes[p],
)
for (const p of smallPrimes) {
  if (
    Array.from({ length: p }, (_, n) => n).some((n) => polynomial(n) % p === 0)
  ) {
    throw new Error(`Unexpected root modulo ${p}`)
  }
}
if (
  !Array.from({ length: 40 }, (_, n) => polynomial(n)).every(
    (value) => primes[value],
  )
) {
  throw new Error("The first forty values must be prime")
}

const parts = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1100" viewBox="0 0 1000 1100">',
  "<title>Forty primes, then a square</title>",
  "<desc>The polynomial n squared plus n plus 41 gives primes for n from zero through 39, then 1681, the square of 41, at n equals 40. All residue classes were checked to show that no prime below 41 divides any value of this polynomial.</desc>",
  '<rect width="1000" height="1100" fill="#101c2a"/>',
  '<g font-family="sans-serif" fill="#e7eef5">',
  '<text x="90" y="65" font-size="32">Forty primes, then a square</text>',
  '<text x="90" y="108" font-size="26" fill="#6de2cc">f(n) = n² + n + 41</text>',
  '<text x="90" y="145" font-size="17" fill="#adbdce">The first forty values, for n = 0, …, 39, are all prime.</text>',
]
for (let n = 0; n < 40; n++) {
  const x = 90 + (n % 8) * 103
  const y = 185 + Math.floor(n / 8) * 80
  parts.push(
    `<rect x="${x}" y="${y}" width="92" height="68" fill="none" stroke="#31465a"/>`,
    `<text x="${x + 10}" y="${
      y + 20
    }" font-size="13" fill="#adbdce">n = ${n}</text>`,
    `<text x="${x + 10}" y="${y + 52}" font-size="24" fill="#6de2cc">${polynomial(
      n,
    )}</text>`,
  )
}
parts.push(
  '<rect x="90" y="610" width="813" height="90" fill="none" stroke="#efb864"/>',
  '<text x="110" y="644" font-size="17" fill="#adbdce">n = 40</text>',
  '<text x="110" y="679" font-size="26" fill="#efb864">1,681 = 41 × 41</text>',
  '<text x="90" y="758" font-size="24">Why the streak survives</text>',
)
for (const [index, p] of smallPrimes.entries()) {
  const x = 90 + (index % 6) * 136
  const y = 815 + Math.floor(index / 6) * 48
  parts.push(
    `<text x="${x}" y="${y}" font-size="17" fill="#6de2cc">mod ${p}</text>`,
    `<text x="${x}" y="${
      y + 20
    }" font-size="13" fill="#adbdce">no zero residue</text>`,
  )
}
parts.push(
  '<g font-size="17" fill="#adbdce">',
  '<text x="90" y="945">For every prime p &lt; 41, no residue n makes f(n) divisible by p.</text>',
  '<text x="90" y="975">For 0 ≤ n ≤ 39, f(n) ≤ 1,601 &lt; 41².</text>',
  '<text x="90" y="1005">Any composite in that range needs a prime factor below 41.</text>',
  '<text x="90" y="1035">No such factor exists. At n = 40, f(n) = 41².</text>',
  '<text x="90" y="1065">In a spiral centered on 41, these values lie on one diagonal.</text>',
  "</g></g></svg>",
)
await writeFile(
  new URL("./forty_primes.svg", import.meta.url),
  parts.join("\n") + "\n",
)
console.log(
  "Saved forty_primes.svg; verified all 40 primes and every residue modulo primes below 41.",
)
