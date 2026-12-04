# WaterWatch

## Elevator pitch

A water lab report is hard for a family or a school to act on. WaterWatch reads the results, marks every reading above the federal screening benchmarks and prints the next steps in English or Spanish.

## Inspiration

A water lab report arrives as a table of numbers, units and method codes. A family or a school can read the numbers but cannot tell which ones matter, what may be behind them or what to do next. WaterWatch was built to answer three questions for one tap: which readings sit above the federal screening benchmarks, where the problem is likely to come from, and what the next steps are. Every scenario in it is synthetic, so a learner can practice reading a report on invented data.

## What it does

WaterWatch is a field notebook that runs entirely in the browser. It has no dependencies, no build step and no network calls, and its Content Security Policy forbids every connection.

- **Scenarios.** Four synthetic data sets load with their verdict on the card: School tap, Industrial corridor, After the storm and Municipal baseline. The School tap loads on start. Its first-draw lead reading is 24.6 ppb against a 10 ppb action level, and the same fountain after a flush reads 3.1 ppb.
- **Quick entry.** A visitor types a lead, a nitrate and a PFOA value and WaterWatch writes the CSV row and screens it. The values are compared with the lead action level of 10 ppb, the nitrate MCL of 10 mg/L as N and the PFOA MCL of 4.0 ppt. A field left blank stays blank, so it is shown as not reported and never becomes zero. A value that is not a decimal is refused, and the field is marked and focused.
- **Screen report.** Every reading is compared with its EPA benchmark using exact decimal arithmetic, so a reading is never rounded before it is compared. The report also shows WHO guideline values for comparison, the PFAS Hazard Index, and the likely sources and field steps for the selected tap.
- **Models.** An evaporation model, a first-draw flush model and a filter cost comparison, each labelled as an idealized teaching model.
- **Print.** A one-page field audit sheet prints in English or in Spanish.
- **Labs.** Two cards at the top of the page jump to the labs. The mixture and sensitivity lab compares all four scenarios against every benchmark, runs 32 self-tests in the page and exports a brief stamped with a SHA-256 digest that a bookmark link restores. The SDG 6 clean-water equity lab grades the 6.1.1, 6.3.2 and 6.4.2 indicators for the selected tap and prices five low-cost interventions against a grant budget.
- **Exports.** An audit CSV and a fingerprinted JSON bundle cover every loaded tap. Each is tagged `synthetic` or `unverified-input` according to where the data came from, so a typed or pasted sample is never presented as a bundled scenario.

## How we built it

WaterWatch is plain HTML, CSS and JavaScript modules. The screening engine, the CSV parser, the diagnostic, the two labs and the export writers are separate modules with no dependencies.

Readings are held as exact decimals and compared with integer arithmetic, so a value equal to its benchmark reads "at" and never falls to the wrong side of a rounding step. The CSV parser is a state machine that fails closed and reports the row and field of every problem.

The Node suite holds 797 tests, and a verifier script runs every suite and fails if the README's per-suite counts drift from the live counts. A headless Chrome smoke run adds 164 checks at 1440 by 900, 1280 by 800, 768 by 1024 and 390 by 844, including the quick entry, both lab cards and the printed page count in both languages. A second headless audit of the SDG 6 lab adds 56 checks.

According to the commit history, the screening workbench was first committed on 21 November 2026, the mixture and sensitivity lab on 22 November and the SDG 6 equity lab on 23 November. The quick entry, the lab cards and the CSV disclosure were added in December 2026.

## Challenges we ran into

- **A mixture can fail when no single reading does.** In the Industrial corridor scenario no single reading is above its benchmark, yet the four PFAS contributions sum to a Hazard Index of exactly 1.27, which is above the benchmark of 1. The screen flags the mixture and still shows each single reading as below.
- **Rounding.** The federal PFAS rule displays a Hazard Index to one significant figure. WaterWatch shows that rounded figure as context and compares the exact sum, so the flag depends on the exact value and not on the display.
- **Missing values.** A blank cell means the lab did not report a number. The parser refuses `ND` and `<` entries rather than turning them into zero, and the quick entry leaves a blank field blank.
- **Advice during an advisory.** During a boil, do-not-drink or do-not-use advisory, or after a positive E. coli result, every modeled reduction is withheld, and a household filter is never presented as the fix.

## Accomplishments that we're proud of

- 797 tests pass, and 32 self-tests rerun inside the page on demand.
- Every export is tagged as synthetic or as unverified input.
- The screen never rounds a reading before comparing it.
- A visitor can go from an empty page to a screened sample by typing three numbers, without writing a line of CSV.

## What we learned

A screening tool earns trust by saying what it is not. One sample from one tap is not a compliance determination or a potability clearance, and the page says so beside every result. Holding values as exact decimals, tagging every export with its origin and refusing to invent a value for a blank cell did more for the tool's usefulness than any added feature.

## What's next for WaterWatch

More scenarios, and a path to published utility data. The printed field audit sheet also needs a partner who would use it, such as a school nurse or a community water organization, named only with that partner's consent.

## Built with

HTML, CSS, JavaScript modules, SVG, the Node.js test runner and headless Chrome. WaterWatch has no runtime dependencies and sends nothing in the background.

AI disclosure. AI coding assistants helped write the code, tests and documentation under Aariv Patel's direction, and two commits in the public history credit Devin as a co-author. The Mistral Vibe coding agent added the quick entry, the lab cards, the CSV disclosure, their tests and this document in December 2026. The page itself runs no language model. Every result is computed by the deterministic screening engine in `src/engine.js` over synthetic or user-typed data, and every figure stated here is measured by the test suite, the headless audits or the engine.
