# G1203: Conduit Abacus — Art Direction & Technical Brief

## 1. Technical Frame
- **Engine / Renderer**: HTML5 Canvas 2D + crisp inline/external SVG UI vectors + CSS3 GPU-accelerated transitions
- **View / Camera**: Orthographic 2D side-elevated industrial substation rack with 3-layer parallax depth
- **Reference Resolution**: 1920x1080 logical scale with responsive DPR scaling (`devicePixelRatio` capped at 2 for crispness and laptop performance)
- **Aspect & Safe Area**: `expand` framing with `clamp()` fluid HUD margins and `env(safe-area-inset-*)` mobile support
- **Target Platforms**: Desktop, laptop, tablet, mobile touch & keyboard navigation

## 2. Visual System (Substation Industrial)
- **Shape Language**: Chamfered octagonal/hexagonal industrial housings, cylindrical plasma conduits, crisp beveled relay columns, distinct bead geometry (`+` positive hexagonal-core node vs `-` negative circular-ring node)
- **Value Structure**: Deep midnight navy (`#080D1B`) atmospheric backdrop (`10-15%` luminance) with recessed slate-steel relay trenches (`#0F172A` - `#16223B`) and high-contrast glowing plasma elements (`80-100%` luminance)
- **Color Roles**:
  - Background / Void: `#080D1B`
  - Primary Energy / Telemetry: `#00E5FF` (Electric Cyan)
  - Conduit Plasma Flow: `#3478FF` (Plasma Blue)
  - High-Voltage / Reactor Accent: `#A855F7` (Violet Energy)
  - Surge Hazard Active: `#F044C8` (Magenta)
  - Surge Warning / Caution: `#FFB547` (Amber Electricity)
  - Positive Polarity (`+`): `#FF6B6B` (Coral Red + `+` symbol + inner diamond core)
  - Negative Polarity (`-`): `#39D9FF` (Ice Cyan + `-` symbol + inner ring core)
  - Stabilized Bridge / Solved: `#66F2A3` (Mint Emerald)
  - Primary Typography: `#EAF2FF` (Neutral Ice White)
- **Typography**: `'Space Grotesk'` (display/UI) + `'JetBrains Mono'` (numeric sums, timers, telemetry) with system sans/mono fallbacks
- **Motion Character**: Strong `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) for UI under 250ms, spring physics for bead snap-to-slot, asymmetric press feedback (`scale(0.97)`), `prefers-reduced-motion` support
- **Accessibility**: Color is never the sole indicator; every polarity, surge state, and column completion uses shape/icon/text redundancy with >= 4.5:1 text contrast.
