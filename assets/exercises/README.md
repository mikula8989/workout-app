# Exercise photos

The main page and /v2/ use the same V2 runtime and history. The previous player is available at classic.html. All three pages use the photo viewer in technique.js. Coordinates for the existing studio photos are measured on a 280 × 158 reference rectangle. The assets/poses sheets use their native pixel coordinates. They are AI-generated studio stills matched to the existing model, with the threaded-arm pose informed by [FitCraft](https://getfitcraft.com/exercises/quadruped-thread-the-needle).

Each frame has a viewport, a regional focus and at least two cues. Flip the image and pins together for the other side. The red overlay marks a general region, not a measure of muscle activation. The movement photos and cues have not been independently reviewed by a clinician.

Run `node --test tests/technique.test.cjs` and inspect the photos at phone size, including the mirrored views. Update the shared service-worker.js cache list and version when adding photos.

References for selected movements

- [Supine deep neck flexion, South Tees Hospitals](https://www.southtees.nhs.uk/resources/deep-neck-flexion-in-supine/)
- [Short-lever Copenhagen plank, Figure 2C](https://pmc.ncbi.nlm.nih.gov/articles/PMC8811547/)
- [Reverse crunch, ACE](https://www.acefitness.org/resources/everyone/exercise-library/76/reverse-crunch/)
- [Get-up basics, StrongFirst](https://www.youtube.com/watch?v=0bWRPC49-KI)
