import { batch, computed, signal } from "@preact/signals"
import {
  createSpiral,
  type Diagonal,
  factorize,
  MAX_START,
  onDiagonal,
  shuffleMarks,
  shuffleWithinParity,
} from "./spiral.ts"
import "./style.css"

const side = signal(41)
const start = signal(41)
const draftStart = signal("41")
const diagonal = signal<Diagonal>("rising")
const selected = signal(41)
const draftSelected = signal("41")
const seed = signal(1)
const preserveParity = signal(false)
const points = computed(() =>
  createSpiral({ side: side.value, start: start.value }),
)
const marks = computed(() => points.value.map(({ prime }) => prime))
const shuffledMarks = computed(() =>
  preserveParity.value
    ? shuffleWithinParity(points.value, seed.value)
    : shuffleMarks(marks.value, seed.value),
)
const primeCount = computed(() => marks.value.filter(Boolean).length)
const last = computed(() => start.value + side.value ** 2 - 1)
const selectedPoint = computed(() => points.value[selected.value - start.value])
const factors = computed(() => factorize(selected.value))
const format = (number: number) => number.toLocaleString("en-US")

const selectNumber = (number: number) => {
  selected.value = number
  draftSelected.value = String(number)
}

const setExperiment = (options: {
  start: number
  side: number
  diagonal: Diagonal
}) =>
  batch(() => {
    start.value = options.start
    draftStart.value = String(options.start)
    side.value = options.side
    diagonal.value = options.diagonal
    selectNumber(options.start)
  })

const Plot = ({ shuffled }: { shuffled: boolean }) => {
  const half = (side.value - 1) / 2
  const extent = side.value + 1
  const plotMarks = shuffled ? shuffledMarks.value : marks.value
  const highlighted = points.value.filter((point) =>
    onDiagonal(point, diagonal.value),
  )
  const highlightedCount = highlighted.filter(
    (point) => plotMarks[point.value - start.value],
  ).length
  const label = shuffled ? "Shuffled positions" : "Prime positions"
  return (
    <figure>
      <figcaption>
        <h2>{label}</h2>
        <span>
          {diagonal.value === "none"
            ? `${format(primeCount.value)} marks`
            : `${highlightedCount} / ${highlighted.length} on the highlighted line`}
        </span>
      </figcaption>
      <svg
        class="plot"
        viewBox={`${-half - 1} ${-half - 1} ${extent} ${extent}`}
        role="img"
        aria-label={`${label}: ${format(
          primeCount.value,
        )} marked positions. ${highlightedCount} of ${highlighted.length} highlighted positions are marked.`}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const x = Math.round(
            ((event.clientX - rect.left) / rect.width) * extent - half - 1,
          )
          const y = Math.round(
            ((event.clientY - rect.top) / rect.height) * extent - half - 1,
          )
          const point = points.value.find(
            (point) => point.x === x && point.y === y,
          )
          if (point) selectNumber(point.value)
        }}
      >
        <title>{label}</title>
        <desc>
          {shuffled
            ? "The same number of marks, randomly reassigned to positions. Marks do not indicate primality here."
            : "Numbers spiral outward from the center, starting right and then turning up, left, and down. Teal marks indicate primes."}{" "}
          Click a position to inspect its number, or use the Inspect number
          field below.
        </desc>
        {highlighted.length > 1 && (
          <line
            class="diagonal"
            x1={diagonal.value === "rising" ? -half : 0}
            y1={diagonal.value === "rising" ? half : 0}
            x2={half}
            y2={diagonal.value === "rising" ? -half : half}
            stroke-width="1"
            vector-effect="non-scaling-stroke"
          />
        )}
        {points.value.map((point, index) => {
          const marked = plotMarks[index]
          if (
            !marked &&
            !onDiagonal(point, diagonal.value) &&
            (shuffled || side.value > 21)
          ) {
            return null
          }
          return (
            <g key={point.value}>
              {(marked || onDiagonal(point, diagonal.value)) && (
                <circle
                  class={marked ? "prime-dot" : "unmarked-dot"}
                  cx={point.x}
                  cy={point.y}
                  r={marked ? 0.2 : 0.12}
                />
              )}
              {!shuffled && side.value <= 21 && (
                <text
                  class={marked ? "prime-number" : "other-number"}
                  x={point.x}
                  y={point.y}
                  text-anchor="middle"
                  dominant-baseline="central"
                  font-size="0.3"
                >
                  {point.value}
                </text>
              )}
            </g>
          )
        })}
        <rect
          class="selection"
          x={selectedPoint.value.x - 0.45}
          y={selectedPoint.value.y - 0.45}
          width="0.9"
          height="0.9"
          stroke-width="1"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </figure>
  )
}

export const App = () => (
  <main>
    <header>
      <h1>Prime spiral</h1>
      <p class="intro">
        Arrange consecutive numbers in a square spiral and look for patterns in
        the primes. A prime is a whole number greater than 1 with exactly two
        positive divisors: 1 and itself.
      </p>
      <p class="intro">
        The left picture marks real primes in teal. The right shuffles the same
        number of dots. Compare the two to see which lines depend on the actual
        numbers.
      </p>
      <p aria-live="polite">
        {format(start.value)}–{format(last.value)} · {format(primeCount.value)}{" "}
        primes in {format(side.value ** 2)} positions
      </p>
    </header>
    <div class="controls">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          batch(() => {
            start.value = Number(draftStart.value)
            selectNumber(start.value)
          })
        }}
      >
        <label>
          Center number
          <input
            type="number"
            min="1"
            max={MAX_START}
            step="1"
            required
            value={draftStart.value}
            onInput={(event) => (draftStart.value = event.currentTarget.value)}
          />
        </label>
        <button type="submit">Apply</button>
      </form>
      <label>
        Grid size
        <select
          value={side.value}
          onChange={(event) =>
            batch(() => {
              side.value = Number(event.currentTarget.value)
              if (selected.value > last.value) selectNumber(start.value)
            })
          }
        >
          {[11, 21, 41, 101, 201].map((size) => (
            <option key={size} value={size}>
              {size} × {size}
            </option>
          ))}
        </select>
      </label>
      <label>
        Highlight
        <select
          value={diagonal.value}
          onChange={(event) =>
            (diagonal.value = event.currentTarget.value as Diagonal)
          }
        >
          <option value="none">None</option>
          <option value="rising">Upper-right / lower-left</option>
          <option value="square-ray">Lower-right ray</option>
        </select>
      </label>
      <label>
        Shuffle within
        <select
          value={preserveParity.value ? "parity" : "all"}
          onChange={(event) =>
            (preserveParity.value = event.currentTarget.value === "parity")
          }
        >
          <option value="all">All positions</option>
          <option value="parity">Odd / even numbers</option>
        </select>
      </label>
      <button type="button" onClick={() => seed.value++}>
        Reshuffle
      </button>
    </div>
    <div class="presets">
      <button
        type="button"
        onClick={() =>
          setExperiment({ start: 1, side: 101, diagonal: "square-ray" })
        }
      >
        Odd squares
      </button>
      <button
        type="button"
        onClick={() =>
          setExperiment({ start: 41, side: 41, diagonal: "rising" })
        }
      >
        Forty primes
      </button>
    </div>
    <p class="guide">
      Try <strong>Forty primes</strong> for a diagonal with 40 primes and one
      composite, 1,681 = 41 × 41. <strong>Odd squares</strong> shows a ray
      containing 1, 9, 25, 49, … with no primes. Click a position to inspect its
      number; use <strong>Reshuffle</strong> to change the comparison.
    </p>
    <div class="plots">
      <Plot shuffled={false} />
      <Plot shuffled />
    </div>
    <p class="legend">
      Teal: prime positions on the left; shuffled marks on the right. Amber:
      highlighted line. Both panels have exactly {format(primeCount.value)}{" "}
      marks.
      {preserveParity.value && (
        <> Odd and even numbers keep their separate mark counts.</>
      )}
    </p>
    {diagonal.value !== "none" && (
      <p class="formula">
        {diagonal.value === "rising"
          ? `Highlighted numbers: 4x² − 2x + ${format(start.value)}, x = −${
              (side.value - 1) / 2
            }, …, ${(side.value - 1) / 2}.`
          : `Highlighted numbers: (2k + 1)² + ${format(
              start.value - 1,
            )}, k = 0, …, ${(side.value - 1) / 2}.`}
        {start.value === 41 &&
          side.value >= 41 &&
          diagonal.value === "rising" && (
            <> At x = −20, the number is 1,681 = 41 × 41.</>
          )}
      </p>
    )}
    <section class="inspection" aria-label="Number inspection">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          selectNumber(Number(draftSelected.value))
        }}
      >
        <label>
          Inspect number
          <input
            type="number"
            min={start.value}
            max={last.value}
            step="1"
            required
            value={draftSelected.value}
            onInput={(event) =>
              (draftSelected.value = event.currentTarget.value)
            }
          />
        </label>
        <button type="submit">Inspect</button>
        <button
          type="button"
          disabled={selected.value === start.value}
          onClick={() => selectNumber(selected.value - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={selected.value === last.value}
          onClick={() => selectNumber(selected.value + 1)}
        >
          Next
        </button>
      </form>
      <p role="status">
        <strong>{format(selected.value)}</strong>{" "}
        {selected.value === 1
          ? "is neither prime nor composite."
          : selectedPoint.value.prime
            ? "is prime."
            : `= ${factors.value.map(format).join(" × ")}.`}{" "}
        Position ({selectedPoint.value.x}, {selectedPoint.value.y}).
      </p>
    </section>
  </main>
)
