---
name: Ronic Takougang
description: Data engineer and analyst; every figure on the site is drawn from the projects' own data.
colors:
  paper: "#F7F6F1"
  surface: "#FFFFFF"
  surface-2: "#ECEBE5"
  ink: "#12191F"
  ink-2: "#464E55"
  ink-3: "#5C656B"
  line: "#D6D6CF"
  hair: "#E3E3DD"
  axis: "#A9ADB0"
  ui-border: "#80868C"
  petrol-1: "#6BB9DF"
  petrol-2: "#3899C5"
  petrol-3: "#0F7BA7"
  petrol-4: "#016085"
  petrol-5: "#034866"
  no-data: "#E4E5E1"
  vermilion: "#E64A1B"
  vermilion-ink: "#C0401C"
  vermilion-soft: "#F9D8CB"
  deep: "#0D1E27"
  deep-ink: "#EBEFF2"
  deep-ink-2: "#BBC6CD"
  deep-ink-3: "#99A7B0"
  deep-vermilion: "#F0662B"
  success: "#12703F"
  error: "#BF2A2F"
typography:
  display:
    fontFamily: "Archivo, Archivo Fallback, Arial Narrow, sans-serif"
    fontSize: "clamp(3rem, 1.15rem + 6.4vw, 6.5rem)"
    fontWeight: 760
    lineHeight: 0.9
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Archivo, Archivo Fallback, Arial Narrow, sans-serif"
    fontSize: "clamp(2.125rem, 1.55rem + 2.2vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Archivo, Archivo Fallback, Arial Narrow, sans-serif"
    fontSize: "clamp(1.1875rem, 1.05rem + 0.6vw, 1.375rem)"
    fontWeight: 500
    lineHeight: 1.35
    fontVariation: "'wdth' 100"
  body:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Fallback, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Fallback, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
  data:
    fontFamily: "IBM Plex Mono, IBM Plex Mono Fallback, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  sm: "2px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  s-10: "128px"
  margin: "clamp(20px, 5vw, 64px)"
  gutter: "clamp(16px, 2vw, 24px)"
  gutter-wide: "clamp(28px, 4vw, 72px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "#000000"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "11px 12px"
    height: "48px"
  tooltip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
---

# Design System: Ronic Takougang

## Overview

**Creative North Star: "The Annotated Figure"**

The site reads like a short technical report set in a newspaper's data section. It uses ink on warm paper and one petrol ramp for magnitude. A single vermilion mark points at what each figure is about. The figures carry the identity: Fig. 1 to Fig. 5, each drawn from a project's own records, one mark per record. Type and layout make room for them and label them.

Density is editorial, not app-like: wide margins, a 12-column grid, generous vertical space between projects, and long-form text held to a reading measure. Deep petrol-black bands (`deep`) break the paper rhythm. One band holds Stockz, and another closes every page with Contact and the footer. On them the ramp flips so that "low" always sits next to the background.

Rejected outright: dev-portfolio templates, SaaS landing pages, status pills, monospace kickers above titles, stat tiles, screenshot grids, glassmorphism, gradients, decorative 3D and scroll-reveal animation.

**Key Characteristics:**
- Figures first: every visual is data, labelled "Fig. n" and backed by a table.
- One hue for magnitude, one signal for the subject. Nothing else is coloured.
- A condensed, heavy display face against a plain, sturdy text face.
- Flat surfaces, hairline rules and 2 px corners.
- Motion only to replay data.

## Colors

Warm paper and blue-black ink, one sequential petrol ramp, and a vermilion signal used sparingly.

### Primary
- **Petrol ramp** (petrol-1 to petrol-5, light to dark): magnitude in every figure, such as commute time, error and count. It is one hue with lightness that only goes one way. The two lightest steps are under 3:1 on paper, so they only mark context, and every value is also in the figure's table.

### Secondary
- **Vermilion** (vermilion for marks; vermilion-ink for text, links in figures and the focus ring): the subject of a figure. Examples are the 48 affordable communes, the ads naming the chosen skill and the eight offers for one mouse. It also colours the keyboard focus ring. On deep bands it becomes deep-vermilion.

### Neutral
- **Paper** (paper): the page.
- **Surface** (surface): fields, tooltips and the white band behind Other projects.
- **Surface-2** (surface-2): code and quiet fills.
- **Ink** (ink, ink-2, ink-3): text, from headings down to captions. All three pass 4.5:1 on paper.
- **Hairlines** (line, hair, axis): rules between projects, gridlines and figure axes. They are decorative, never the only cue.
- **Control border** (ui-border): fields and secondary buttons, at 3.4:1.
- **Deep** (deep, with deep-ink 1 to 3): full-width dark bands, with their own text steps checked against them.

### Named Rules
**The One Signal Rule.** Vermilion marks the subject of a figure and the focus ring, nothing else. Buttons are ink, links are ink, and headings never take the signal.

**The Flip Rule.** On a deep band the petrol ramp reverses, so the step closest to the background always means "low".

## Typography

**Display Font:** Archivo, variable width and weight (with a metric-matched Arial fallback)
**Body Font:** IBM Plex Sans (with a metric-matched Arial fallback)
**Data Font:** IBM Plex Mono

**Character:** Archivo is set heavy and slightly wide for the name and titles, so headings have weight without size alone. Plex Sans is a plain, engineered reading face. Plex Mono appears only where data is: axis ticks, numbers in tables, Fig. 1's readout and code.

### Hierarchy
- **Display** (760, 48 to 104 px, line height 0.9, width 112): the name, once per page.
- **Headline** (740 to 800, 34 to 72 px, line height 0.95 to 1): section and project titles. Today each section sets its title differently: Work is 800 at 40 to 72 px, projects are 800 at 34 to 52 px at width 108, and Experience is tall and condensed.
- **Title** (500 to 600, 19 to 30 px, line height 1.2 to 1.35, width 100): project taglines and Milan's finding quote.
- **Body** (400, 17 px, line height 1.6): running text, held to 68 characters at most.
- **Label** (500 to 600, 13 to 15 px): buttons, field labels, captions and legends.
- **Data** (Plex Mono 400, 12 to 13 px): axes, table numbers and readouts only.

### Named Rules
**The Mono-Is-Data Rule.** Monospace never decorates. If a string isn't a measurement, a value or code, it's set in Plex Sans.

## Layout

A 12-column grid inside a 1,440 px wrap, with fluid margins (20 to 64 px) and gutters (16 to 24 px). The gap between a project's text and its figure is wider, 28 to 72 px. Spacing follows a 4 px base scale (4, 8, 12, 16, 24, 32, 48, 64, 96 and 128 px).

Below 960 px everything is one column, with the text before the figure. From 960 px the hero splits into 5 and 7 columns, with Fig. 1 beside the text, and each project takes its own arrangement:
- Toit & Trajet leads with its map.
- The job market puts its text first.
- Stockz runs full width on the deep band.
- ShopWise leads with its figure.

Further breakpoints are at 600 and 720 px. Running text never exceeds 68 characters.

## Elevation & Depth

Flat. Depth comes from tone (paper, white surface and the deep bands) and from 1 px hairlines, not from shadows. The one shadow is the open mobile menu (`0 8px 24px` at 12 % ink), which floats over the page.

### Named Rules
**The Flat-Paper Rule.** Nothing at rest has a shadow. Separation is a hairline or a change of band.

## Shapes

Nearly square: a 2 px radius on buttons, fields, code, tooltips and the focus ring. Figure marks are squares, dots, bars and polygons, never rounded blobs. Borders are 1 px hairlines. The focus ring is 2 px and sits 3 px outside the element.

## Components

### Buttons
- **Shape:** nearly square (2 px), 48 px tall, padding 0 22 px, Plex Sans 600 at 15 px.
- **Primary:** ink background with paper text. It turns pure black on hover and presses down 1 px when active.
- **Secondary:** a white surface with a control border; the border darkens to ink on hover.
- **Ghost / text link:** underlined ink. The underline thickens from 1 to 2 px on hover.

### Inputs / Fields
- **Style:** a white surface, a 1 px control border, 2 px corners and a 48 px minimum height. Text is Plex Sans 17 px.
- **Focus:** a 2 px vermilion-ink outline, with the border turning vermilion-ink too.
- **Error:** an error-red border and inner hairline, and an error message with an icon below the field.

### Navigation
- A header on paper with a hairline under it. The name is set in Archivo 750 at width 118.
- Links are ink-2. On hover they turn ink, with a 2 px underline drawn as an inset shadow.
- A CV button and a FR / EN switch sit at the right. Below the breakpoint the links fold into a menu, the one element with a shadow.

### Figure (signature component)
- Each figure is an SVG drawn at build time: one mark per record, the petrol ramp for magnitude and vermilion for the subject.
- It is a single tab stop. Arrow keys, Home and End walk the records that matter, and Escape hides the tooltip.
- Hover, tap and focus all show the same tooltip, on paper with a 2 px corner, and a polite live region reads it out.
- Under it are a caption, starting with "Fig. n", and a closed "The numbers behind the figure" table.

## Do's and Don'ts

### Do:
- **Do** draw every visual from a project's own records, and label it "Fig. n" with a table behind it.
- **Do** keep vermilion for the subject of a figure and the focus ring.
- **Do** step the colours for a deep band against the deep background, and flip the ramp there.
- **Do** keep text at 4.5:1 or more and tap targets at 44 px or more, on paper and on deep.
- **Do** use Plex Mono only for data and code.

### Don't:
- **Don't** add status pills, monospace kickers, stat tiles, card grids or screenshot grids.
- **Don't** use gradients, glassmorphism, shadows at rest or decorative 3D.
- **Don't** animate on scroll. Motion replays data, and stops under `prefers-reduced-motion`.
- **Don't** colour buttons, links or headings with the signal.
- **Don't** add a second hue to the ramp, or use the ramp's steps as categories.
