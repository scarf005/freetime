"""Draw a square spiral of primes using only the Python standard library."""

from math import isqrt
from pathlib import Path


def primes_up_to(limit):
    sieve = bytearray(b"\x01") * (limit + 1)
    sieve[:2] = b"\x00\x00"
    for divisor in range(2, isqrt(limit) + 1):
        if sieve[divisor]:
            start = divisor * divisor
            sieve[start : limit + 1 : divisor] = b"\x00" * (
                (limit - start) // divisor + 1
            )
    return sieve


def spiral(side):
    """Yield (number, x, y), starting at the center and moving right."""
    x = y = 0
    number = 1
    yield number, x, y
    length = 1
    directions = ((1, 0), (0, -1), (-1, 0), (0, 1))
    while number < side * side:
        for index, (dx, dy) in enumerate(directions):
            for _ in range(length):
                if number == side * side:
                    return
                x, y = x + dx, y + dy
                number += 1
                yield number, x, y
            if index % 2:
                length += 1


def main():
    side = 101
    limit = side * side
    sieve = primes_up_to(limit)
    prime_count = sum(sieve)
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1100" viewBox="0 0 1000 1100">',
        '<title>Prime spiral: 1 to 10,201</title>',
        '<desc>Primes are teal dots in a square spiral. Amber dots mark the lower-right diagonal of odd squares, all composite except the central 1, which is also not prime.</desc>',
        '<rect width="1000" height="1100" fill="#101c2a"/>',
        '<g font-family="sans-serif" fill="#e7eef5">',
        '<text x="96" y="65" font-size="32">Order hiding in the primes</text>',
        f'<text x="96" y="100" font-size="17" fill="#adbdce">1 to {limit:,} · {prime_count:,} primes · a {side} × {side} square spiral</text>',
        '</g>',
    ]
    for number, x, y in spiral(side):
        px, py = 500 + 8 * x, 550 + 8 * y
        if sieve[number]:
            parts.append(f'<circle cx="{px}" cy="{py}" r="2.5" fill="#6de2cc"/>')
        elif x == y and x > 0:
            parts.append(f'<circle cx="{px}" cy="{py}" r="2" fill="#efb864"/>')
    parts.extend([
        '<circle cx="500" cy="550" r="3" fill="#e7eef5"/>',
        '<g font-family="sans-serif" font-size="17" fill="#adbdce">',
        '<circle cx="100" cy="991" r="3" fill="#6de2cc"/>',
        '<text x="116" y="997">Prime numbers</text>',
        '<circle cx="315" cy="991" r="3" fill="#efb864"/>',
        '<text x="331" y="997">Odd squares: 9, 25, 49, 81, ...</text>',
        '<text x="96" y="1035">One diagonal has no primes: its numbers are (2k + 1)², k ≥ 1.</text>',
        '<text x="96" y="1065">The center is 1. Read right, then up, left, and down in growing turns.</text>',
        '</g></svg>',
    ])
    destination = Path(__file__).with_name("prime_spiral.svg")
    destination.write_text("\n".join(parts) + "\n", encoding="utf-8")
    print(f"{prime_count:,} primes among 1..{limit:,}; saved {destination.name}")


if __name__ == "__main__":
    main()
