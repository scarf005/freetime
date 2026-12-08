import { defineConfig } from "vite-plus"
import preact from "@preact/preset-vite"

export default defineConfig({
  base: "/freetime/",
  plugins: [preact()],
  fmt: {
    semi: false,
    printWidth: 80,
    ignorePatterns: ["prime_spiral.svg", "forty_primes.svg"],
  },
  lint: {
    ignorePatterns: ["dist/**"],
    options: { typeAware: true, typeCheck: true },
  },
  test: { include: ["src/**/*_test.ts"] },
  staged: { "*": "vp check --no-error-on-unmatched-pattern" },
})
