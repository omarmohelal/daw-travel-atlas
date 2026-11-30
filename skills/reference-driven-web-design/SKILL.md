---
name: reference-driven-web-design
description: Redesign or design a website's visual direction from studied, real references instead of from memory. Use this whenever someone wants a site to look like, feel like, or reach the finish of specific templates or sites (GetLayers, Framer, Webflow, Awwwards and similar), says a design was rejected as dated, generic or weak and wants a new direction, asks for several design options to choose from, or asks for a premium, bold or template-quality look, even if they never say the word "reference". Also use it for bilingual or Arabic RTL redesigns that must hold the same quality in both directions. It covers studying references in a browser, a reference matrix, three real prototypes, choosing one, building it, and reviewing it in a browser at several widths.
---

# Reference-driven web design

A design made from memory lands on the average of everything the model has seen. A design made from
references that were actually opened, scrolled and measured lands somewhere specific. This skill is the
discipline that keeps the second kind honest: study first, decide in writing, prototype with real content,
choose by looking, build, then review what was rendered.

It does not replace craft skills (layout, type, motion, colour). It decides what they are aimed at.

## Inputs to collect before starting

- The site as it is now: repository, live URL, screenshots. Open it. Note what must survive (content, URLs,
  saved data, language behaviour, tests).
- The references the owner named, and why they like them if they said. One sentence from the owner about a
  reference outweighs your own reading of it.
- What was already tried and rejected. A rejected direction is an anti-reference: write down what it had in
  common with the others that failed (in the worked example, three rejected openings were all "one full-bleed
  photograph with type on it").
- Constraints: languages and directions, performance budget, asset rights, tools available for browsing.

## Workflow

### 1. Study references in a browser

Inspect at least ten individual designs, at least five of them full experiences in the same category as the
site. Start with the ones the owner named. For each, record the fields in `references/visual-analysis.md`.
Where to look and what each source is good for: `references/source-catalog.md`.

Two rules matter more than the count:

- **Tag every claim** as seen (a screenshot or video frame), measured (read from the DOM) or tested (you
  operated the control and watched the result). A preview video is not a live page, and a listing thumbnail is
  not a design. If a source cannot be opened, replace it and write down the substitution.
- **Look at the phone layout** or say that you could not. Do not infer mobile from desktop.

Browsing is slow and fills context, so it is a good job for a subagent with a narrow brief: the list of
sources, the fields, the tagging rule, the safety rules (public previews only, no sign-in, no purchase, no
forms, no downloads, never work around bot checks), and a file to write. Read its file, not its transcript,
and re-check anything the decision will rest on.

Keep captures of third-party sites in local research folders. They are study material, not assets.

### 2. Write the reference matrix

One row per design decision, one source per row, one sentence on what is taken and how it changes for this
product. Typical rows: opening composition, navigation, discovery of the main items, detail view, gallery,
saved or personal items, typography, motion, mobile, second language or direction.

Then name **one dominant direction** in a sentence a stranger could draw from. The matrix serves that
sentence. If two rows pull in different directions, the sentence wins and the row changes source.

Take vocabulary, never pages: proportions, rhythm, control shapes, type ratios, motion timing. Layout, copy,
imagery and code are written fresh. Paid or gated material stays where it is.

### 3. Build three opening prototypes that really differ

Three single-file prototypes, each with the final photographs and the real copy, each showing the opening on
desktop, the opening on a phone and the start of the next section, and each able to perform the product's
main actions (in the example: choose a destination and an hour, see the route, save a place).

"Materially different" means different structure, not different paint: a cinematic one, an editorial one and
an interactive one is a good default spread. Before building, check each against the rejected directions. If
one of the three is the rejected idea again, it is there as a control, and you should expect it to lose.

Recipes for the common compositions, with assets, construction, mobile, accessibility and performance for
each: `references/composition-recipes.md`.

### 4. Choose by looking

Screenshot all three at desktop and phone size, in every language, and compare the images side by side.
Decide with these questions, in this order:

1. Which one shows what the product is without reading a word?
2. Which one is least like what was rejected?
3. Which one keeps its strength on a phone and in the second language?
4. Which one can carry the inner pages (detail, saved items, credits) without a second design language?

Pick one and say why in two sentences. Graft at most one idea from each loser. Do not average them.

### 5. Build it as its own thing

If the old design must stay available, give the new direction its own stylesheet and its own opening
component rather than overrides on top of the old rules; overrides inherit the old design's proportions.
Keep the behavioural contract (URLs, test hooks, storage keys, language switching) and restyle or rebuild
everything visible. Tokens first: colour by role, a type scale, radii by role, motion durations.

Motion: `references/motion-recipes.md`. Second language and RTL: `references/arabic-rtl.md`.

### 6. Review what was rendered, twice

Render at 360, 390, 768, 1024 and 1440 in every language, look at the images, list defects, fix them in one
batch, render again. Two passes, then stop. The checklist and the scripted way to do it:
`references/browser-review.md` and `scripts/review-shots.cjs`.

Run the project's lint, type check, build and tests. If the new direction is one of several builds, run the
tests against an old one too, because shared files changed.

### 7. Report with evidence

Deliver: the references and what each contributed, the matrix, the three prototypes and the reason for the
choice, before and after screenshots, the capability table below, and a plain list of what was not verified
or not available.

| Capability (skill or tool) | Decision it produced | Evidence (screenshot or check) |
|---|---|---|

One row per skill or tool actually used. A row without evidence is removed, not padded.

## Decision rules

- The owner's stated taste beats a pattern that merely repeats across references.
- A reference contributes only what was seen, measured or tested. Estimates from video are labelled.
- When a pattern needs an asset you do not have rights to, change the pattern, not the rights.
- One memorable element per screen. Everything else is quiet.
- If the second language breaks a composition (letter spacing, joined scripts, line height), redesign that
  element for the script instead of shrinking it.
- A prototype that cannot perform the main actions is a poster. It does not enter the comparison.
- Never state a contrast ratio, a performance number or a browser result that was not measured in this run.

- A scroll-driven scene is justified only when the product has a real ordered axis to put under the scroll
  (time, steps, a route). Build it from the scroll scene recipe in `references/motion-recipes.md` and read its
  traps first.

## Completion criteria

- Ten or more references recorded with tags, at least five in category, substitutions disclosed.
- A matrix with one source per decision and one named direction.
- Three working prototypes compared from screenshots, one chosen with reasons.
- The chosen direction carried through every page type, in every language.
- Two review passes with screenshots at five widths; lint, types, build and tests passing.
- A report that separates verified from unverified.

A worked example with the defects it surfaced, which shaped several rules above: `examples/daw-case-study.md`.
