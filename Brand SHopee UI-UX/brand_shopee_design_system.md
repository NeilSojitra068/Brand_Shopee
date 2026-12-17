---
name: "Brand Shopee Editorial Boutique"
description: "Warm alabaster, deep espresso ink, and terracotta editorial design system for Brand Shopee's mobile-first women's ethnic wear catalogue and owner studio."
---

## Overview

Brand Shopee is a mobile-first digital catalogue and boutique management experience for a physical-store-first women's ethnic wear shop carrying curated labels such as W, Biba, Wishful, and Jaipore. Inspired by quiet luxury fashion editorials, the interface pairs warm alabaster surfaces and oat-stone studio cards with deep espresso typography, terracotta accents, and generous breathing room. The aesthetic is calm, trustworthy, and tactile—never crowded or transactional—guiding shoppers to explore collections and visit the store while empowering the store owner to manage inventory effortlessly from a smartphone.

## Colors

The palette is anchored in warm alabaster (`#FBF9F6`) and oat-linen tonal layers (`#F5F3F0`, `#EFEEEB`) that let rich ethnic fabrics, embroidery, and photography take center stage. Deep espresso (`#1B1C1A`) provides crisp editorial contrast, while burnt terracotta (`#602612` / `#7D3C26`) and muted taupe (`#665D54`) serve as primary and secondary accents. Deep peacock teal (`#003F3F`) is reserved for positive availability and verified states, and crimson (`#BA1A1A`) signals sold/unavailable or destructive actions.

```yaml
colors:
  success: "#1F5E3B"
  on-success: "#FFFFFF"
  warning: "#8A5300"
  on-warning: "#FFFFFF"
  light:
    primary: "#602612"
    on-primary: "#FFFFFF"
    primary-container: "#7D3C26"
    on-primary-container: "#FFFFFF"
    secondary: "#665D54"
    on-secondary: "#FFFFFF"
    secondary-container: "#EEE0D4"
    on-secondary-container: "#372F27"
    tertiary: "#003F3F"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#D2ECEC"
    on-tertiary-container: "#002020"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9F6"
    on-background: "#1B1C1A"
    surface: "#FBF9F6"
    surface-dim: "#DBDAD7"
    surface-bright: "#FBF9F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F0"
    surface-container: "#EFEEEB"
    surface-container-high: "#EAE8E5"
    surface-container-highest: "#E4E2DF"
    on-surface: "#1B1C1A"
    surface-variant: "#F6DDD6"
    on-surface-variant: "#54433E"
    outline: "#86736D"
    outline-variant: "#D9C1BB"
    inverse-surface: "#30312F"
    inverse-on-surface: "#F2F0ED"
    inverse-primary: "#FFB59D"
  dark:
    primary: "#FFB59D"
    on-primary: "#561F0B"
    primary-container: "#7D3C26"
    on-primary-container: "#FFDBD0"
    secondary: "#D1C4B9"
    on-secondary: "#372F27"
    secondary-container: "#50483F"
    on-secondary-container: "#EEE0D4"
    tertiary: "#8ED2D2"
    on-tertiary: "#003737"
    tertiary-container: "#005858"
    on-tertiary-container: "#AAEFEE"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131412"
    on-background: "#E4E2DF"
    surface: "#131412"
    surface-dim: "#131412"
    surface-bright: "#393938"
    surface-container-lowest: "#0E0E0D"
    surface-container-low: "#1B1C1A"
    surface-container: "#1F201E"
    surface-container-high: "#2A2A28"
    surface-container-highest: "#343533"
    on-surface: "#E4E2DF"
    surface-variant: "#54433E"
    on-surface-variant: "#D9C1BB"
    outline: "#A18C86"
    outline-variant: "#54433E"
    inverse-surface: "#E4E2DF"
    inverse-on-surface: "#30312F"
    inverse-primary: "#904B34"
```

## Typography

A high-contrast editorial pairing balances boutique warmth with mobile clarity. **Playfair** brings Didone serif elegance to hero titles, collection names, and italic lookbook captions. **Poppins** handles all navigation, product titles, prices, buttons, and owner dashboard forms with clean geometric legibility, while **Source Code Pro** formats bust measurements, OTP codes, and inventory counts. All levels above `32px` include explicit `-mobile` counterparts.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 50px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 26px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0.5px
  title-md:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0.25px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.8px
  label-md:
    fontFamily: "Poppins"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.8px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 1px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first **Fluid Grid** for smartphones (`390px` base, `16px` page margins, `12px`–`16px` grid gutters, `44px` minimum touch targets, iPhone safe-area bottom clearance for sticky bottom navigation). Scales cleanly to 8-column tablet (`768px`) and 12-column desktop (`1280px` max container) with `24px`–`32px` gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

**Tonal layers and low-contrast hairlines.** Inspired by the flat editorial reference, Brand Shopee avoids heavy drop shadows. Hierarchy is established through subtle surface-container steps (`surface` -> `surface-container-low` -> `surface-container`) paired with `1px` `outline-variant` hairlines where interactive boundaries need definition. Sticky mobile bottom bars and slide-up filter sheets use a subtle upward surface step and a crisp top hairline.

## Shapes

Sharp-yet-approachable editorial geometry: product photography and editorial lookbook frames use minimal rounding (`4px` or `8px`) to preserve a high-fashion magazine feel, while touch-friendly pills, size chips, and bottom sheets use `12px`–`24px` or `9999px` full-pill radii for comfortable mobile tapping.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Quiet, immediate feedback on taps (`100ms` ease-out) and smooth deceleration for slide-up filter sheets and swipeable product galleries (`250ms`). Nothing loops or bounces playfully.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, poised, and boutique-authentic. Write like a knowledgeable stylist in an upscale Indian ethnic wear showroom—never pushy, never generic e-commerce hype.
- **Capitalisation:** Uppercase tracked labels (`label-md` / `label-lg`) for navigation, brand names, and editorial section eyebrows; title case for product names and collection titles; sentence case for descriptions and owner form helpers.
- **Terminology:** Use "Catalogue", "Wishlist", "Visit Our Store", "Available in Store", "Bust Size (in)", and "Sold / Hidden"—never "Cart", "Bag", "Checkout", "Order", or "Shipping".
- **Button & action labels:** Clear verb phrases (`Explore Collection`, `Apply Filters`, `Save to Wishlist`, `Add New Product`, `Get Directions`).
- **Numbers & currency:** Indian Rupee (`₹`) with `tabular-nums` and comma grouping (`₹2,499`, `₹4,299`). Bust measurements always show inches (`36"`, `38"`, `40"`, `42"`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
