# Sleep breathing prototype — visual fidelity QA

## Source of truth

- Figma file: `rAsmvIDNY5bUvMB9MtTPvZ`
- Reference frame: `40:229`
- Initial source asset: `dist/projects/breathing/assets/figma-original-initial.png`
- Active source asset: `dist/projects/breathing/assets/figma-original-active.png`
- Exhale source asset: `dist/projects/breathing/assets/figma-original-exhale.png`
- Original source size: 1125 × 2355 px

The original PNG is the rendered screen itself. The fixed status bar, top navigation, title, sound control, phase row, curve, START label, How to do area, and home indicator are not redrawn in HTML or CSS. The black phone shell is a separate presentation layer and does not alter the original screen ratio.

## Implementation under review

- Page: `dist/projects/breathing/index.html`
- Styling: `dist/shared/breathing.css`
- Time and interaction state: `dist/shared/breathing.js`
- Dynamic overlays: phase activation, ring scale, phase/count text, elapsed/progress, Pause/Resume/Restart
- Desktop screen viewport: 318 × 665.671875 CSS px
- Capture scale: 3.537735849 DPR, producing 1125 × 2355 px
- Mobile screen viewport at 390 px: 300 × 628 CSS px
- Source and implementation aspect ratio: 1125 / 2355 = 0.477707

## Same-size comparison evidence

- Initial implementation: `../../outputs/breathing-fidelity-static-1125x2355.png`
- Initial reference/implementation comparison: `../../outputs/breathing-fidelity-static-comparison.png`
- Inhale implementation: `../../outputs/breathing-fidelity-inhale-1125x2355.png`
- Inhale reference/implementation comparison: `../../outputs/breathing-fidelity-inhale-comparison.png`
- Hold implementation: `../../outputs/breathing-fidelity-hold-1125x2355.png`
- Exhale implementation: `../../outputs/breathing-fidelity-exhale-1125x2355.png`
- Exhale reference/implementation comparison: `../../outputs/breathing-fidelity-exhale-comparison.png`

## State and interaction coverage

- Initial: exact original PNG at `00:00/01:16`; dynamic overlays are hidden.
- Inhale: four-second continuous halo expansion; Inhale source phase state active.
- Hold: seven-second stable halo; Hold phase state active.
- Exhale: eight-second continuous halo contraction; Exhale source phase state active.
- Complete: entered only at 76 seconds; halo returns to the original resting scale; one Restart action.
- Four 19-second cycles: passed.
- Full real-time 76-second course: passed.
- Pause held elapsed time, progress, phase, and halo transform unchanged: passed.
- Resume continued from the same elapsed position: passed.
- Restart returned to the exact source initial state: passed.
- 390 px viewport had no horizontal page overflow: passed.
- Navigation remained 62 px high: passed.
- Browser console errors: none.

## Comparison history

### Pass 1

- P1: the previous HTML/CSS recreation drifted in phone proportions, typography, icons, phase alignment, curve geometry, ring construction, and lower controls.
- Fix: replaced the recreated fixed interface with the actual 1125 × 2355 Figma PNG and retained the phone shell as an independent outer layer.

### Pass 2

- P2: the dynamic ring mask left a gap in the source curve, and the inner/outer ring boundary produced a white seam.
- Fix: moved the mask below the curve and changed the seam to a source-colored boundary. The information badge is now an exact transparent crop from the source asset.

### Remaining source constraints

- P3: the supplied Figma context exposes full-screen initial, active, and exhale raster assets, but no separate full-screen Hold raster. The Hold phase strip is derived from the same source pixels, with only its active/inactive colors changed.
- P3: active and exhale reference screenshots represent different course timestamps from the live QA captures. Layout is compared at the same 1125 × 2355 canvas size; count/time differences reflect the continuously running timer.
- P3: the independent black phone shell is visible only outside the rounded screen corners and is not part of the APP UI.

## Final result

passed
