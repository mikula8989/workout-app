# Exercise diagrams

Both app versions load the same vector diagrams from `technique.js`. The original WebPs here are retained for older installations. The current program, gym alternatives and timed yoga stages use local SVGs even when online. The gallery at `technique.html` reads the three program files and groups exercises with the same diagram.

- Use the exact program variant. Check joint position, support points, side, resistance and the end of the range against the written instructions.
- Define labeled frames using `add`, `still` or `pair`. Orange marks a target region, not an activation measurement. Teal shows direction. For small movements, crop close or change the view. For long movements, add per-frame instructions in `phaseHints`.
- Use a unique imageKey or add a title override in `names` when variants share a legacy key. Yoga uses pose keys, including a separate mapping for Tabletop.
- Run `node --test tests/technique.test.cjs`. Inspect the overview and each phase at phone width, check the two gym variants and test both app versions offline. Bump script and cache versions in both shells on release.

## Review notes

The original 63 WebPs included a seated chin tuck for a supine drill, a wall anchor for a foot-held band march, an incomplete get-up sequence, and the same image for a hold and a leg raise. The old yoga photo table also shared the cat/cow key with a neutral tabletop position. Older remote photos, fallback pose drawings and damaged sprite files are no longer required by either shell.

These are simplified technique diagrams. Hidden structures and depth are approximations, and software tests cannot establish clinical accuracy. References for selected movements:

- [Supine deep neck flexion, South Tees Hospitals](https://www.southtees.nhs.uk/resources/deep-neck-flexion-in-supine/)
- [Short-lever Copenhagen plank, Figure 2C](https://pmc.ncbi.nlm.nih.gov/articles/PMC8811547/)
- [Reverse crunch, ACE](https://www.acefitness.org/resources/everyone/exercise-library/76/reverse-crunch/)
- [Get-up basics, StrongFirst](https://www.youtube.com/watch?v=0bWRPC49-KI)
