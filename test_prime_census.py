"""Check the census parity shortcut against independent trial division."""

import unittest
from collections import Counter
from math import isqrt

from prime_census import census


def trial_prime(value):
    return value >= 2 and all(value % divisor for divisor in range(2, isqrt(value) + 1))


class PrimeCensusTests(unittest.TestCase):
    def test_histograms_include_odd_and_even_centers_at_small_boundaries(self):
        for maximum in (1, 2, 3, 41, 100):
            with self.subTest(maximum=maximum):
                expected = Counter(
                    sum(trial_prime(4 * x * x - 2 * x + center) for x in range(-20, 21))
                    for center in range(1, maximum + 1)
                )
                result = census(maximum)
                self.assertEqual(result["histogram"], dict(expected))
                self.assertEqual(sum(result["histogram"].values()), maximum)

    def test_leaders_are_ranked_by_count(self):
        self.assertEqual(census(4000)["leaders"], [(40, 41), (32, 3527), (32, 17)])

    def test_invalid_ranges_are_rejected(self):
        for maximum in (0, -1, 100_000_001, 1.5, True):
            with self.subTest(maximum=maximum), self.assertRaises(ValueError):
                census(maximum)


if __name__ == "__main__":
    unittest.main()
