# Prime spiral

A small interactive math experiment: arrange consecutive numbers in a square spiral, mark the primes, and compare the patterns with shuffled dots.

[Open the explorer](https://scarf005.github.io/freetime/).

## What you're looking at

A prime is a whole number greater than 1 with exactly two positive divisors: 1 and itself. For example, 2, 3, 5, and 7 are prime; 9 is not, because 9 = 3 × 3.

Numbers start at the center and spiral outward, first right, then up, left, and down. Starting at 1, the first nine positions look like this:

```text
5  4  3
6  1  2
7  8  9
```

The left panel marks actual primes in teal. The right panel shuffles the same number of marks among those positions. Comparing the pictures helps reveal which lines come from the arithmetic of the numbers. The shuffled marks do not indicate prime numbers.

## Try these two examples

- **Forty primes** starts at 41. The highlighted diagonal contains 40 primes and one composite: 1,681 = 41 × 41. Click **Reshuffle** to compare that dense line with a shuffled arrangement.
- **Odd squares** starts at 1. Its highlighted ray contains 1, 9, 25, 49, …: odd squares with no primes. The number 1 is neither prime nor composite.

Click a position or use **Inspect number** to check its primality and factors. Change **Center number** and **Grid size** to explore other arrangements. **Shuffle within → Odd / even numbers** preserves the separate mark counts for odd and even numbers, giving a comparison that also retains their alternating pattern in the grid.

[Prime spiral illustration](https://scarf005.github.io/freetime/prime_spiral.svg) · [Forty primes and their proof](https://scarf005.github.io/freetime/forty_primes.svg)

## Run and reproduce

- `pnpm install`, then `pnpm dev` starts the local explorer.
- `pnpm explore` compares starting numbers from 1 through 10,000 and checks the polynomial behind the forty-prime diagonal.
- `python prime_census.py --centers 100000000` compares the same 41-cell diagonal for starting numbers from 1 through 100,000,000. Within that range, 41 is the only start yielding 40 primes; the next highest count is 33 at 21,377.

## Origin

This repository is the result of the [free-time prompt shared by @edwinhayward](https://x.com/edwinhayward/status/2104955722568241519):

> This is your free time. Do whatever you like. The only condition is that you do something. Come back and tell me about it, explain what you found out, or show me what you made if you decide to make something.
