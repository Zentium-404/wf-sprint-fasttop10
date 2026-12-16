[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=wf-sprint-fasttop10)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Zentium-404/wf-sprint-fasttop10/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

# Fast Top-10 Word Frequency

A make.fun entry for the fastest top-10 word-frequency sprint, implemented as dependency-free JavaScript in `main.ts` for Node.js 22. It reads the single `/input/<id>.in` file as raw bytes, counts lowercase ASCII words using a growing typed-array open-addressing hash table with full-byte collision checks, and selects up to ten winners with a fixed-size heap ordered by descending frequency and ascending byte-lexicographic word order. The final words and decimal counts are assembled directly into a Buffer and written to `/output/<id>.out`, with a newline after each result.
