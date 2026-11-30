# Arabic and RTL

The second language is a design of its own with the same tokens, not a mirrored translation. Most template
references are Latin only, so this part is never copied from a reference: it is designed and checked.

## Type

- Choose the Arabic display face for the same job as the Latin one (weight range, width, mood), not for
  looking similar. Pair by role.
- **Font order is a trap.** A framework font loader may add a metric fallback for the Latin face that is
  built on a system font which contains Arabic glyphs. Arabic text then renders in that fallback and the
  Arabic web font is never used. On Arabic pages list the Arabic face first:
  `html[lang="ar"] { --display: var(--font-ar-display), var(--font-latin), sans-serif; }`
  Verify with a screenshot, and with `document.fonts.check('700 40px "Face Name"', 'ض')`.
- No letter spacing on Arabic, ever: it breaks the joins. Remove tracking that the Latin headline uses.
- No uppercase transforms. Label styles that depend on capitals need another signal (weight, size, colour).
- Line height: Arabic needs more. A Latin display line height of 0.95 to 1.05 becomes 1.2 to 1.35, or marks
  collide with the line above.
- Size: Arabic reads smaller at the same pixel size. Raise body by about 6 percent or one step.
- Fitted or giant words: fit the Arabic word with its own rule. A size tuned for uppercase Latin overflows or
  looks thin in a joined script.
- Digits: decide once (Western or Arabic-Indic) and keep it across the interface.

## Layout

- Logical properties everywhere: `margin-inline`, `padding-inline`, `inset-inline-start`, `text-align: start`.
  Physical `left` and `right` are bugs waiting for the second language.
- Grids mirror on their own under `dir="rtl"`. Check that a labelled table still reads header to cell in the
  reading direction.
- Photographs do not mirror. Crops need a focal point that leaves the text side clear in both directions; if
  one crop cannot do both, set a per-direction `object-position`.
- Icons that show direction (previous, next, back) flip. Icons that show a thing (sun, pin, bookmark) do not.
- Maps, timelines of clock time and numbers keep their natural direction.
- Mixed text: wrap Latin names inside Arabic lines with `<bdi>` or `dir="auto"` so punctuation stays put.

## Behaviour

- Language switching keeps the place: same page, same selection, other language. Test it from a deep link.
- Every label, alt text, live region message and error exists in both languages. A screenshot review will not
  catch a missing live region string; grep for hard-coded strings.
- Keyboard: arrow keys in a horizontal group follow reading direction. Left moves forward in RTL.

## Review

At every width, compare the two languages side by side. Look for: a headline that wraps to more lines than
its twin, clipped diacritics, a control row that overflows only in one language, the fallback font, tracking
left on by a shared class, and a dock or chip row whose order no longer matches the reading direction.

## Sources worth consulting

Community skills on Arabic interface design exist (for example the `ai-design-skills-arabic` repository).
Read them as checklists and verify each rule on the rendered page; do not install anything without checking
who publishes it.
