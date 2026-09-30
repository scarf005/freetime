"""Count primes on 41-cell rising diagonals beyond the interactive app's range."""

import argparse
import json
from collections import Counter

from prime_spiral import primes_up_to


def census(maximum):
    if type(maximum) is not int or not 1 <= maximum <= 100_000_000:
        raise ValueError("centers must be an integer from 1 to 100,000,000")
    offsets = tuple(4 * x * x - 2 * x for x in range(-20, 21))
    sieve = primes_up_to(maximum + max(offsets))
    # Even centers give only even values; center 2 contributes the sole prime 2.
    histogram = Counter({0: maximum // 2 - (maximum >= 2), 1: int(maximum >= 2)})
    leaders = []
    for center in range(1, maximum + 1, 2):
        count = sum(sieve[center + offset] for offset in offsets)
        histogram[count] += 1
        if count >= 32:
            leaders.append((count, center))
    assert sum(histogram.values()) == maximum
    return {
        "centers": maximum,
        "histogram": {count: frequency for count, frequency in sorted(histogram.items()) if frequency},
        "leaders": sorted(leaders, reverse=True),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--centers", type=int, default=100_000_000)
    args = parser.parse_args()
    try:
        result = census(args.centers)
    except ValueError as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2))
