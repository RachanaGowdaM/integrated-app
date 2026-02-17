# KodNest Premium Build System

Design system for a serious B2C product. One mind, one voice, no visual drift.

---

## 1. Design Philosophy

- **Calm** — No visual noise. Space and clarity over density.
- **Intentional** — Every element has a purpose. No decoration for its own sake.
- **Coherent** — Same patterns everywhere. Predictable structure and behavior.
- **Confident** — Clear hierarchy, readable type, decisive color use.

**Avoid:** Gradients, glassmorphism, neon colors, decorative animations, hackathon-style UI, hype language.

---

## 2. Color System

Maximum four colors across the entire system.

| Role        | Token              | Value     | Usage                          |
|------------|--------------------|-----------|--------------------------------|
| Background | `--color-bg`       | `#F7F6F3` | Page and card backgrounds      |
| Primary    | `--color-text`     | `#111111` | Headings, body, primary UI     |
| Accent     | `--color-accent`   | `#8B0000` | Primary actions, key emphasis  |
| Success    | `--color-success`  | Muted green | Success states, confirmations |
| Warning    | `--color-warning`  | Muted amber | Warnings, caution             |

- **Success (muted green):** `#4A5D4A` or equivalent. No bright green.
- **Warning (muted amber):** `#8B6914` or equivalent. No bright yellow/orange.
- No additional palette colors. Use opacity or borders if variation is needed.

---

## 3. Typography

### Headings
- **Font:** Serif. Confident, readable. (e.g. Lora, Source Serif 4, or similar.)
- **Scale:** Large, generous. Clear hierarchy (e.g. 2rem → 1.5rem → 1.25rem).
- **Spacing:** Generous letter-spacing and margin; no cramped headlines.

### Body
- **Font:** Clean sans-serif. (e.g. Inter, Source Sans 3, or system-ui.)
- **Size:** 16–18px.
- **Line height:** 1.6–1.8.
- **Measure:** Max width 720px for text blocks. Never full-width long-form text.

### Rules
- No decorative or novelty fonts.
- No random sizes (e.g. 13px, 19px). Use a defined scale only.

---

## 4. Spacing System

Single scale. Use only these values.

| Token           | Value |
|-----------------|-------|
| `--space-xs`    | 8px   |
| `--space-sm`    | 16px  |
| `--space-md`    | 24px  |
| `--space-lg`    | 40px  |
| `--space-xl`    | 64px  |

**Rule:** Never use arbitrary spacing (e.g. 13px, 27px). Whitespace is part of the design.

---

## 5. Global Layout Structure

Every page follows this order, top to bottom:

1. **Top Bar**
2. **Context Header**
3. **Primary Workspace** + **Secondary Panel** (side-by-side)
4. **Proof Footer**

### 5.1 Top Bar
- **Left:** Project name (text only, no icon unless required).
- **Center:** Progress indicator — "Step X / Y" (e.g. Step 2 / 5).
- **Right:** Status badge: one of **Not Started** | **In Progress** | **Shipped**. Same component, different state.

### 5.2 Context Header
- **Headline:** Large serif, one line. Clear purpose.
- **Subtext:** One line, sans-serif. No hype or marketing language.
- **Tone:** Informative, not salesy.

### 5.3 Primary Workspace (≈70% width)
- Main product interaction area.
- Clean cards, predictable components.
- No crowding; use spacing scale.

### 5.4 Secondary Panel (≈30% width)
- **Step explanation:** Short copy only.
- **Copyable prompt box:** Monospace or clear font; one-tap copy.
- **Actions:** Copy | Build in Lovable | It Worked | Error | Add Screenshot. Calm styling, consistent with primary/secondary button rules.

### 5.5 Proof Footer (persistent bottom section)
- **Checklist:**  
  □ UI Built | □ Logic Working | □ Test Passed | □ Deployed  
- Each item requires user proof input (e.g. link, confirmation).
- Same checkbox/control style everywhere.

---

## 6. Component Rules

### Buttons
- **Primary:** Solid `--color-accent` (#8B0000). White or off-white text. Same border-radius as all interactive elements.
- **Secondary:** Outlined (border color from palette). Same hover and radius as primary.
- **Hover:** Single, consistent effect (e.g. slight darkening or opacity). No bounce, no scale tricks.

### Inputs
- Clean borders (1px). No heavy shadows.
- Clear focus state (e.g. border color change or subtle outline). Same border-radius as buttons.

### Cards
- Subtle border. No drop shadows.
- Padding from spacing scale (e.g. `--space-md` or `--space-lg`).

### Consistency
- One border-radius value for buttons, inputs, cards (e.g. 4px or 6px).
- Same hover treatment everywhere (duration and easing from Interaction Rules).

---

## 7. Interaction Rules

- **Transitions:** 150–200ms, ease-in-out.
- **No bounce,** no parallax, no decorative motion.
- Use transitions only for state changes (hover, focus, open/close).

---

## 8. Error & Empty States

### Errors
- Explain what went wrong and how to fix it.
- Never blame the user. Tone: helpful and clear.

### Empty states
- Provide a clear next action (e.g. "Add your first item" with a single primary action).
- Never leave a section feeling dead or ambiguous.

---

## 9. File Map

- `styles/design-tokens.css` — Colors, spacing, type scale, radii, transitions.
- `styles/base.css` — Reset, body, typography defaults.
- `styles/layout.css` — Top bar, context header, workspace, secondary panel, proof footer.
- `styles/components.css` — Buttons, inputs, cards, badges, checklist, prompt box.
- `styles/index.css` — Single entry point; imports all of the above in order.

**Usage:** Link or `@import` only `styles/index.css`. Order must remain: tokens → base → layout → components.

---

*KodNest Premium Build System — Calm, intentional, coherent, confident.*
