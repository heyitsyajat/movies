# Movies Design System & Component Specs

Extracted from the reference landing page with placeholder media assets.

## Layout & Breakpoints
- Root background: `#050505` with an ambient full-page radial gradient wash tied to the active hero slide palette.
- Full-bleed viewport width (`1440px+`); horizontal row padding `24px` (`px-6`) on mobile/tablet, `64px` (`lg:px-16`) on desktop (`>=1024px`).
- Header bar: fixed top, `px-6 lg:px-12 py-4 lg:py-6`.
- Footer container: `max-w-7xl mx-auto` (`1280px`), `py-8 px-6 lg:px-16 pb-28 lg:pb-8`.

## Components

### 1. GlassHeader / FloatingNavPill
- **Variants**: Desktop top-right floating pill (`>=1024px`) + separate circular Chat button; Mobile/tablet (`<1024px`) bottom frosted dock (`6` icon-only triggers).
- **Sizes**: Desktop nav pill `h-12` (`48px`), padding `6px` (`3px` when scrolled), item height `40px`. Chat button `40x40px`.
- **States**: Default glass (`rgba(14,14,16,0.38)` + `blur(20px) saturate(160%)`), scrolled (`rgba(12,12,14,0.52)`), active white pill (`#ffffff` bg, `#000000` text, `.pill-glow`), inactive (`rgba(255,255,255,0.6)` -> `hover:#ffffff`), `focus-visible` `2px` white ring.
- **Seasonal Accent**: Pixel snow cap atop the pill and multi-color hanging string lights underneath.
- **A11y**: `<nav aria-label="Main navigation">`, real `<button>`/`<a>` elements, keyboard focusable, `aria-current="page"` on active tab.

### 2. HeroCarousel
- **Variants**: 7 auto-rotating slides (`8s` interval) with smooth crossfade and dynamic ambient page color bleed.
- **Sizes**: `h-[85vh]` (`min-h-[540px] max-h-[820px]`), content container `max-w-2xl` (`672px`), `pb-20 lg:pb-24 lg:pl-16`.
- **States**: Active slide dot (`w-8 h-2` with animated inner progress bar), inactive dot (`w-2 h-2 bg-white/40 hover:bg-white/70`).
- **Actions**:
  - `Play` Primary CTA: `h-[52px] px-7 rounded-full`, `bg-[#f2f2f2] hover:bg-white text-black font-bold text-lg tracking-wide`.
  - `HeroActionPill`: Split glass pill (`bg-white/10 backdrop-blur-[20px] border border-white/10 rounded-full`), left half `+` (Add to list / toggles to `✓`), `1px x 24px` vertical divider (`bg-white/25`), right half `i` (More Info modal).
- **A11y**: Slide controls have `aria-label`, pause/jump via indicators, real `<button>` actions.

### 3. ProviderRow & ProviderTile
- **Sizes**: Horizontal scrollable track (`gap-5 lg:gap-6 px-6 lg:px-16`), edge fade mask, tile width `76px` (`92px` desktop), icon container `64x64px` (`80x80px` desktop) `rounded-2xl`.
- **States**: Default `ring-1 ring-white/10`, hover `ring-white/30 scale-105`, selected active filter highlight `ring-2 ring-white`, `focus-visible` ring.
- **Label**: `11px`/`12px` `font-medium text-white/55 hover:text-white`, 2-line clamp.

### 4. PosterCard & MediaRow
- **Sizes**: `w-[140px] lg:w-[200px]`, `aspect-[2/3]`, `rounded-xl` (`12px`), `gap-4` (`16px`), row height `min-h-[310px] lg:min-h-[356px]`.
- **Placeholder Styling**: Translucent tinted surface (`bg-white/5`) with subtle internal radial sheen, subtle film/grid placeholder badge, and clean placeholder title/code (`PLACEHOLDER 01`, etc.) so no real movie artwork is used.
- **States**:
  - Desktop hover/focus-within: `scale-105 duration-500 ease-out`, dims placeholder layer, reveals centered white circular Play icon (`w-12 h-12 rounded-full bg-white text-black`), title, year, and yellow star rating (`★ 7.5`).
  - `<1024px`: Title (`13px`) and `★ rating year` (`12px`) render below the card.
- **Carousel Controls**: Left/Right `48x48px` circular arrow buttons (`hidden lg:flex`), smooth horizontal scroll by container width.

### 5. Top10Row (Ranked Poster Card)
- **Sizes**: Rank numeral `.rank-numeral` (`150px` mobile / `220px` desktop, `font-weight: 800`, `line-height: 0.74`, `letter-spacing: -0.07em`) with crisp SVG stroke outline (`#rank-outline`), overlapped by `PosterCard` via `-ml-4 lg:-ml-6`.

### 6. ProviderFilterDropdown (`.menu-panel.theme-glass-drop`)
- **Trigger**: Section heading `Movies on` / `TV Series on` + underlined provider button (`underline decoration-2 underline-offset-4 decoration-[#A3AAAE]`) + chevron.
- **Panel**: `w-56` (`224px`), `bg-[#141414]/65 backdrop-blur-[28px] backdrop-saturate-[180%] border border-white/15 rounded-2xl shadow-pop`.
- **Items**: `14px` `Inter`, default `text-white/75`, hover `bg-white/15 text-white`, selected `text-white` with trailing checkmark.
- **A11y**: `aria-expanded`, `role="menu"` / `role="menuitem"`, Escape and outside-click close.

### 7. AnnouncementModal & Info/Player Modals
- **Panel**: Centered frosted dark card (`max-w-[380px] rounded-3xl bg-[#110e18]/95 border border-white/15 shadow-pop`) over `backdrop-blur-md bg-black/60`.
- **Controls**: Top-right `X` close button (`w-8 h-8 rounded-full bg-white/10 hover:bg-white/20`), `Got it!` full-width pill button (`h-11 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold`).

### 8. ScrollToTopButton
- **Sizes**: `44x44px` fixed `bottom-6 right-6` (or `bottom-24 right-4` on mobile above dock), circular dark translucent fill with `#8ed82c` border and upward arrow (`lucide-react`). Appears after `scrollY > 400`.
