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

### Pass 3 — central readout typography

- Source visual truth: `C:/Users/86131/AppData/Local/Temp/codex-clipboard-0efee29f-f661-449c-a0f3-d07a235c9d7f.png` (432 × 300 px).
- Browser-rendered implementation: `../../outputs/breathing-readout-one-digit.png` (432 × 300 px).
- Focused same-size comparison: `../../outputs/breathing-readout-reference-comparison.png`.
- Two-digit stability evidence: `../../outputs/breathing-readout-two-digits.png`.
- Viewport: 1440 × 1000 CSS px; phone screen 318 px wide; focused crop rendered at 432 × 300 px.
- P2 found: phase title and countdown were undersized relative to the inner circle; title/icon and number needed independent, stable centering.
- Fix: title 11 px → 14 px; countdown 40 px → 54 px; vertical gap 5 px → 10 px; title and source icon use one centered inline-flex group; countdown uses a centered fixed `2ch` width with tabular lining numbers.
- Post-fix evidence: title-group center, one-digit center, and two-digit center are each within 0.008 CSS px of the ring center. One- and two-digit widths are both 60.0625 CSS px. Browser console errors: none.
- Required fidelity surfaces: typography and spacing now match the reference proportions; ring colors, geometry, source image quality, and copy remain unchanged.

### Pass 4 — completion readout alignment

- Source visual truth: `C:/Users/86131/AppData/Local/Temp/codex-clipboard-c42534b5-6947-428d-9269-3ee8efb530eb.png`; the established breathing-stage type scale remains the alignment reference.
- Browser-rendered focused screenshots: `../../outputs/breathing-readout-inhale-final.png`, `../../outputs/breathing-readout-hold-final.png`, `../../outputs/breathing-readout-exhale-final.png`, `../../outputs/breathing-readout-complete-final.png`, and `../../outputs/breathing-readout-complete-mobile.png`.
- Viewports: desktop 1440 × 1000 CSS px and mobile 390 × 844 CSS px. Focused crops use a common 432 px output width; source completion screenshot is 588 × 345 px and serves as a composition reference rather than a pixel-aligned full-screen comparison.
- P2 found: completion applied a separate 9 px title, 18 px time, and extra top margin, shifting the text hierarchy and alignment.
- Fix: all four states now share the same centered label and number track. Complete hides only the question icon and uses `0.58` of the countdown font size for the longer `01:16` value.
- Post-fix metrics: desktop label top 25.8125 px and number track top 49.8125 px in Inhale, Hold, Exhale, and Complete. Horizontal center error is at most 0.008 CSS px. Completion time is 80.125 px wide within a 124.641 px inner circle; at 390 px it is 74.188 px within 117.594 px. No page overflow or browser errors.
- State verification: the real 76-second course reached Complete before capture. Ring dimensions, colors, timer state, and animation logic were not changed. Font, spacing, image quality, and text content were checked in the focused captures.

### Remaining source constraints

- P3: the supplied Figma context exposes full-screen initial, active, and exhale raster assets, but no separate full-screen Hold raster. The Hold phase strip is derived from the same source pixels, with only its active/inactive colors changed.
- P3: active and exhale reference screenshots represent different course timestamps from the live QA captures. Layout is compared at the same 1125 × 2355 canvas size; count/time differences reflect the continuously running timer.
- P3: the independent black phone shell is visible only outside the rounded screen corners and is not part of the APP UI.

## Final result

passed
