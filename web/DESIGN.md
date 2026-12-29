---
name: Agenda Pet
description: Agendamento online e Pet Táxi para petshop, apresentado como a agenda espiral do balcão passada a limpo.
colors:
  cover-royal: "#1f4fa8"
  cover-deep: "#173d85"
  cover-lede: "#dfe8fb"
  cover-footnote: "#c6d4f3"
  paper-white: "#ffffff"
  rule-blue: "#c9d8f0"
  margin-red: "#d7263d"
  ink-navy: "#13244f"
  ink-navy-deep: "#0b1838"
  pen-blue: "#1d3fa0"
  postit-yellow: "#ffe45c"
  highlighter-green: "#b9f27c"
  muted-slate: "#4a5878"
  row-fill: "#f3f6fc"
  error-red: "#a3172b"
  tab-white: "#ffffff"
  tab-blue: "#c9d8f0"
  tab-pink: "#ffd0d6"
  tab-lilac: "#e7e2ff"
  tab-mint: "#dfeee0"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "64px"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "46px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.375
  lede:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "13px"
    fontWeight: 800
  pen:
    fontFamily: "Nanum Pen Script, cursive"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: "40px"
rounded:
  postit: "2px"
  control: "3px"
  sheet: "6px"
  bubble: "16px"
spacing:
  gutter-mobile: "16px"
  gutter-desktop: "32px"
  container: "1240px"
  rule-line: "40px"
  sheet-margin: "64px"
  section-y: "64px"
components:
  button-primary:
    backgroundColor: "{colors.ink-navy}"
    textColor: "{colors.postit-yellow}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink-navy-deep}"
  button-slot:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.pen-blue}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  button-slot-done:
    backgroundColor: "{colors.ink-navy}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  input-postit:
    textColor: "{colors.ink-navy}"
    rounded: "2px 2px 0 0"
    padding: "8px 4px 6px"
  sheet:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.sheet}"
    padding: "24px 24px 32px 64px"
  postit:
    backgroundColor: "{colors.postit-yellow}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.postit}"
    padding: "20px"
  schedule-row:
    backgroundColor: "{colors.row-fill}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.sheet}"
    padding: "0 12px"
    height: "52px"
  divider-tab:
    backgroundColor: "{colors.tab-white}"
    textColor: "{colors.ink-navy}"
    typography: "{typography.label}"
    padding: "10px 8px 10px 12px"
    width: "100px"
  message-bubble:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.bubble}"
    padding: "12px 16px"
---

# Design System: Agenda Pet

Scope: this file documents the **product's** world ("Agenda Pet", provisional name, set in `src/lib/config.ts`), the "Caderno de Agenda" world first built on `/para-clinicas`. Its CSS lives under the `.ap` scope in `src/app/globals.css` and its fonts are loaded per route as `--ap-font-sys` and `--ap-font-pen`. The fictional demo clinic "Pink Dog" has a separate skin; see the last section. Do not mix the two.

## Overview

**Creative North Star: "A Agenda Passada a Limpo"**

The world is the spiral appointment book that sits on the counter of a Brazilian petshop, opened flat and copied out clean. A royal-blue cover fills the background. White sheets ruled in light blue, with a red margin line and a drawn wire spiral, carry the content. The paper side is written in ballpoint-blue handwriting. The system side is the same page set in a firm grotesque, with clickable slots. The owner should recognise their own messy book first, then see it organised.

Color belongs to stationery objects, never to decoration. The yellow post-it holds only the owner's action. The green highlighter marks only Pet Táxi. Divider tabs on the book's edge work as navigation. Depth is physical: paper on a cover, a post-it stuck on a sheet. It is not UI chrome. The signature motion is the "passa a limpo" moment: each pen note gets struck through, and the matching system row lights up, one at a time.

The world rejects the SaaS landing formula (headline, dashboard screenshot, three feature cards) and the pastel paw-print "cute pet" look.

**Key Characteristics:**
- Royal-blue cover ground with a faint woven texture; white ruled sheets on top.
- Two voices: grotesque (system) and pen script (paper). Never swapped.
- Object-bound accents: post-it yellow = owner action, highlighter green = Pet Táxi.
- Divider tabs as navigation, on the right edge on desktop and the top edge on mobile.
- Sample data is always labelled ("dados de exemplo", "exemplo").

## Colors

A stationery palette: cover blue, paper white, ballpoint ink, and two marker accents tied to single meanings.

### Primary
- **Royal Agenda Cover** (cover-royal): The page background on every viewport. Body text on it is white. It carries a two-direction 45° hatch at 2.5–3.5% alpha, like a matte book cover.
- **Deep Cover** (cover-deep): The spine strip behind the spiral, the scrollbar track, and the shadow tone.

### Secondary
- **Post-it Yellow** (postit-yellow): Only the lead-capture post-it, plus the label text on the primary button. Also used for error text that sits directly on the cover.
- **Highlighter Green** (highlighter-green): Only Pet Táxi: the taxi row in the schedule, route stops, and the "Pet Táxi" step in the flow. It is drawn as a marker band covering 12–88% of the line height, never as a solid fill.

### Tertiary
- **Ballpoint Blue** (pen-blue): Handwritten entries, the strike-through stroke, outline "Agendar" buttons, the replay link, and focus rings on paper and post-it.
- **Margin Red** (margin-red): The 2px margin line at 47–49px on ruled sheets, the red pen aside ("mandar zap pra todo mundo!!"), and invalid input underlines.

### Neutral
- **Navy Ink** (ink-navy): All text on paper, the primary button fill, and the reserved-slot fill.
- **Deep Navy Ink** (ink-navy-deep): Hover state of the primary button.
- **Paper White** (paper-white): Sheets, schedule rows, message bubbles, demo buttons, and the "Como funciona" band.
- **Rule Blue** (rule-blue): Ruled lines every 40px, row borders, dividers, text selection, and the scrollbar thumb.
- **Muted Slate** (muted-slate): Secondary lines on paper (row detail, sample labels, step descriptions).
- **Cover Lede** (cover-lede): Lede and supporting paragraphs on the blue cover.
- **Cover Footnote** (cover-footnote): The footer line on the cover.
- **Row Fill** (row-fill): Booked schedule rows. Open slots stay white with a dashed border.
- **Error Red** (error-red): Field and form error text on the post-it.
- **Divider Tab set** (tab-white, tab-blue, tab-pink, tab-lilac, tab-mint): One color per tab, in order. Yellow and green are left out on purpose.

### Named Rules
**The One Meaning Rule.** Post-it yellow means "the owner acts here", and highlighter green means "Pet Táxi". No other element may use either color.

**The Stationery Rule.** Every color must be a real material of the book: cover, paper, rule, margin, ink, pen, post-it, marker, or tab. A color that does not belong to one of these is not part of the world.

## Typography

**Display / System Font:** Bricolage Grotesque (`--ap-font-sys`, via next/font)
**Paper Font:** Nanum Pen Script (`--ap-font-pen`, weight 400)

**Character:** A firm, slightly quirky grotesque at 800 weight speaks for the system. A sober ballpoint script speaks for the owner's own handwriting. The contrast between them tells the before/after story.

### Hierarchy
- **Display** (800, 40px mobile, 56px sm, 58px lg, 64px xl, line-height 0.95, -0.035em): The page H1 only, balanced, max 17ch on mobile.
- **Headline** (800, 34px mobile to 46px sm, line-height 1, -0.03em): Section H2s, max 16–22ch. The closing statement on a sheet uses 30–40px at line-height 1.02.
- **Title** (800, 20–24px): Sheet headings ("Segunda, no caderno"), post-it heading (22px), demo button label (20px), primary button (18px).
- **Body** (400, 16px, line-height ~1.375): Paper content and step text, max 30–60ch. Ledes on the cover are 18–20px.
- **Label** (700–800, 12–15px): Field labels (13px bold), tabs (13px extrabold), the sample-data tag (12px bold), row detail (13px). Sentence case, no uppercase tracking.
- **Pen** (400, 30–32px, line-height 40px): Handwritten entries. The line-height matches the 40px ruling, so the text sits on the lines.

### Named Rules
**The Two Hands Rule.** Pen script appears only on paper, as the owner's handwriting. It is never used for UI labels, buttons or headings. The grotesque is never used to fake handwriting.

**The On-the-Line Rule.** Text set on a ruled sheet uses a 40px line-height so it sits on the rules.

## Layout

The page uses a single centred container (1240px max) with a 16px gutter on mobile and 32px from `sm`. Sections run 56–64px vertically. The first viewport is an open book: on `lg` and up, a three-column grid (`0.68fr 30px 1.32fr`) holds the paper page, the spiral, and the system page. The post-it sits absolutely in the top-right of the system page (250px wide, with 290px of right padding reserved), and the divider tabs (100px) hang off the right edge. Below `lg`, the book stacks in order: paper, a horizontal spiral strip (30px tall), system, then the post-it inline. The tabs move to a horizontally scrolling row on top of the book.

Ruled sheets reserve a 64px left padding so content clears the red margin line. Later sections reuse the same pieces: a sheet next to message bubbles (Pet Táxi), a full-width white band with a five-column numbered flow (Como funciona), a two-column text plus demo-tab stack (Demo), and a closing sheet with an overlapping post-it.

## Elevation & Depth

Depth is physical layering, not interface elevation. The cover is the ground. Sheets sit on it as one bound block with a page-edge line and a long, soft drop. The post-it is the only object that floats above the paper. Everything else is flat and separated by ruled borders.

### Shadow Vocabulary
- **Book block** (`box-shadow: 0 2px 0 #0f2f6b, 0 30px 60px -24px rgba(5,15,45,.75)`): The open book in the first viewport only. The 2px line is the page-block edge.
- **Post-it lift** (`box-shadow: 0 1px 1px rgba(0,0,0,.08), 0 14px 28px -10px rgba(10,25,70,.55)`): Every post-it.
- **Row flash** (`box-shadow: 0 0 0 3px var(--ap-pen)`): A temporary ring, 650ms, on the rows a pen entry resolves.

### Named Rules
**The Paper-on-Cover Rule.** Only physical objects cast shadows (the book, the post-it). Rows, buttons, tabs and bubbles stay flat.

## Shapes

Corners are nearly square, like stationery. The post-it uses 2px, controls 3px, and sheets and rows 6px. The only round shape is the WhatsApp-style message bubble: 16px with a 4px bottom-left tail corner. Divider tabs are rounded only on their free edge (right on desktop, top on mobile). Borders are 2px rule-blue on rows, dashed on open slots. Small tilts make objects feel hand-placed: the post-it at 1.5° (desktop) or -1° (closing), and pen asides at -1° to -2°. The wire spiral is a flat repeating SVG (punched hole and two-tone wire arc), with no bevel.

## Components

### Buttons
Firm and blunt, like a stamp.
- **Shape:** Almost square (3px).
- **Primary ("Quero no meu petshop"):** Navy ink fill with post-it-yellow 18px extrabold label, full width, min height 48px, trailing arrow icon. It lives only inside a post-it.
- **Hover / Focus:** Fill deepens to Deep Navy Ink with a color transition. The focus ring is 3px pen-blue on paper and post-it, and 3px white on the cover, offset 3px.
- **Slot ("Agendar"):** 2px pen-blue outline, pen-blue 14px extrabold text, min height 40px. Hover gives a light blue wash (#eef3fc). When pressed (`aria-pressed`), it fills navy with white text and reads "Feito" with a check.
- **Text links:** Bold, underlined with a 4px offset (replay, header CTA, demo-site link).

### Inputs / Fields
- **Style:** Written on the post-it: 75% white fill, no box, a 2px navy underline, 2px top corners, 16px text. The placeholder is olive (#6b6332).
- **Error:** The underline turns margin-red and the fill rises to 95% white. A 13px bold error-red message is linked by `aria-describedby`.

### Post-it (signature)
A yellow square (2px corners) with the post-it lift, a slight tilt, and 20px padding. It holds a 22px heading, a 14px note and the lead form. It appears exactly where the owner acts, and nowhere else.

### Ruled Sheet (signature)
A white sheet with 40px light-blue rules starting 52px down, a 2px red margin at 47–49px, and 64px left padding. The plain variant (system page) keeps the rules and drops the margin.

### Schedule Row
A 52px-min row with a 2px rule-blue border and 6px corners. It shows the time in extrabold tabular figures (48px column), then the title and a 13px muted detail. Booked rows use row-fill. Open slots are white with a dashed border and a Slot button. The Pet Táxi row puts a highlighter band and a van icon on its title, with a chat icon at the end.

### Navigation: Divider Tabs
Pastel tabs (one Divider Tab color each, 13px extrabold navy). On desktop they are a 100px vertical stack on the book's right edge, rounded on the right, and slide 4px right on hover. On mobile they are a horizontal scroll row on the book's top edge, rounded on top, min height 40px. The cover header shows a plain text nav only between `md` and `lg`.

### Demo Tab Button
A white, full-width tab button: 2px left corners, 6px right corners, a 20px extrabold "Entrar como …" line over a 15px muted description, and a trailing arrow that moves 4px on hover.

### Message Bubble
A white WhatsApp-style bubble (16px, 4px tail corner, max 44ch, 16px text) showing the message the tutor receives. The middle bubble is indented 16px.

### Motion: "Passa a limpo"
On first view (IntersectionObserver at 40%), each pen entry gets a 3px pen-blue strike drawn across it (background-size 0 to 100%, 0.55s), and its system rows go from 55% to 100% opacity (0.6s) with a 650ms flash ring. Steps run at 500ms + 900ms each. All transitions use `cubic-bezier(.16,1,.3,1)`. A "Passar a limpo de novo" link replays the sequence. With `prefers-reduced-motion`, the final state renders immediately and the transitions are removed.

## Do's and Don'ts

### Do:
- **Do** set every surface on the royal cover (cover-royal) and put content on ruled white sheets with 40px rules and the red margin.
- **Do** reserve post-it yellow (postit-yellow) for the owner's action and highlighter green (highlighter-green) for Pet Táxi.
- **Do** use Nanum Pen Script only for handwriting on paper, at a 40px line-height, and Bricolage Grotesque 800 for every system heading.
- **Do** label every sample record as sample ("dados de exemplo", "exemplo").
- **Do** keep shadows to the book block and the post-it; separate everything else with 2px rule-blue borders.
- **Do** resolve the "passa a limpo" sequence instantly under `prefers-reduced-motion`.

### Don't:
- **Don't** build the SaaS landing formula of headline, dashboard screenshot and three feature cards.
- **Don't** use the pastel paw-print "cute pet" look.
- **Don't** use yellow or green for divider tabs, badges or decoration.
- **Don't** use pen script for buttons, labels or navigation.
- **Don't** bring in the Pink Dog demo skin's paper (#F1ECDE), pink (#F05D84), Bebas Neue/Syne/JetBrains Mono, or hard offset shadows.
- **Don't** invent prices, client logos, ratings or results.

## Demo clinic skin (Pink Dog): not this system

The rest of the app (`/`, `/login`, `/cadastro`, `/cliente`, `/staff`, `/admin`, `/motorista`) is the **fictional demo clinic "Pink Dog"**. It runs inside the product, but it is not the product's design system. Its skin is defined in `tailwind.config.ts` and the unscoped rules of `src/app/globals.css`. It is a retro-brutalist look: paper `#F1ECDE` (plus `#E6DFCE` / `#F7F4EB`) with a dot-grid, ink `#181818`, pink `#F05D84` (also `#FFAEC0`, `#E2596A`, `#6EBDC3`, `#E6A535`, `#2E8B57`), and Bebas Neue / Space Grotesk / JetBrains Mono / Architects Daughter / Syne loaded in `src/app/layout.tsx`. It uses hard offset shadows (`4px 4px 0 #181818` and variants). The demo skin stands in for "a client's own brand", and each future client gets its own. Never use its tokens in `.ap` product surfaces, and never use `.ap` tokens to restyle the demo clinic.
