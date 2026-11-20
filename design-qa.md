# Sleep breathing prototype — design QA

## Source of truth

- Figma file: `rAsmvIDNY5bUvMB9MtTPvZ`
- Reference frame: `40:229`
- Initial state: `40:230`
- Running state: `40:236`
- Exhale state: `40:242`
- Source captures:
  - `../outputs/figma-breathing-initial-40-230.png`
  - `../outputs/figma-breathing-active-40-236.png`
  - `../outputs/figma-breathing-exhale-40-242.png`

The Figma reference exposes the course screens as raster mockups. The source mockup group is approximately 128 × 272 px. The implementation recreates its structure with HTML, CSS, local SVG icons, and a time-driven JavaScript state machine; source screenshots are retained only as QA evidence and are not used as implementation assets.

## Implementation under review

- Page: `dist/projects/breathing/index.html`
- Styling: `dist/shared/breathing.css`
- Motion and timing: `dist/shared/breathing.js`
- Local vector assets: `dist/projects/breathing/assets/`
- Desktop phone viewport: 284 × 604 px
- Mobile phone viewport at 390 px: 276 × 587 px

## State coverage

- Initial: START in the resting ring; `00:00/01:16`; How to do visible.
- Inhale: four-second continuous expansion with Inhale indicator active.
- Hold: seven-second stable ring with Hold indicator active.
- Exhale: eight-second continuous contraction with Exhale indicator active.
- Complete: entered only at 76 seconds; ring returns to resting scale; one Restart action.

Browser-rendered evidence:

- `../outputs/breathing-v2-initial-phone.png`
- `../outputs/breathing-v2-inhale-phone.png`
- `../outputs/breathing-v2-hold-phone.png`
- `../outputs/breathing-v2-exhale-phone.png`
- `../outputs/breathing-v2-complete-phone.png`
- `../outputs/breathing-v2-mobile-initial.png`

## Interaction and responsive checks

- Full course ran in real time for 76 seconds: passed.
- Four 19-second cycles and phase boundaries: passed.
- Pause held elapsed time, progress, and ring transform unchanged for 1.5 seconds: passed.
- Resume continued from the paused position: passed.
- Completion occurred only at `01:16/01:16`: passed.
- Restart returned to the initial state: passed.
- 390 px viewport had no page overflow: passed.
- Navigation remained 62 px high: passed.
- Browser console errors: none.

## Comparison history

### Pass 1

- P1: phone proportions and bezel differed from the reference.
- P1: resting and active ring were too small.
- P1: bottom controls and home indicator sat too high.
- P2: status and phase symbols used text approximations.

Fixes: matched the source aspect ratio, bezel and corner radius; increased ring and halo sizes; moved lower controls into the source-aligned bottom region; replaced text glyphs with local SVG assets; removed decorative stage rings that were not part of the APP UI.

### Pass 2

- No P0, P1, or P2 differences remain.
- P3: exact proprietary glyph contours and font rasterization may vary slightly because the available Figma reference is a low-resolution raster mockup and direct Figma asset export was rate-limited.
- The source does not define a completion screen. The added completion state uses the same ring, typography, spacing, and single pill action without introducing a new visual system.

## Final result

passed
