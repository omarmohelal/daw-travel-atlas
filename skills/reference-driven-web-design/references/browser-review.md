# Browser review

Two passes, each: render, look, list, fix in one batch. A third pass is a sign the direction is wrong, not
that the polish is unfinished.

## What to render

| Width | Why |
|---|---|
| 360 | smallest common phone; overflow shows here first |
| 390 | the phone most people will see |
| 768 | tablet; two-column layouts usually break or look empty here |
| 1024 | small laptop; the awkward middle where desktop rules meet narrow space |
| 1440 | the desktop the design was drawn for |

Every page type (opening, detail, saved items empty and full, credits, not found), every language, and each
state that changes the look (in the example: the three hours, because the page tint follows them).

`scripts/review-shots.cjs` does this with Playwright from the project's own install:

```
node scripts/review-shots.cjs <project-dir> <out-dir> <base-url> [paths.json]
```

It writes one JPEG per path, language and width, and prints any page whose `scrollWidth` exceeds the
viewport. Pass absolute paths. If images are large, downscale before viewing them.

## What to look for, in this order

1. **Does it read in one second?** Cover the text. Is the product still clear?
2. **Hierarchy**: one thing leads on each screen. If two things compete, one gets quieter.
3. **The fold on a phone**: the main heading and the main control are both in the first screen.
4. **Overflow and clipping**: sideways scroll, text under a fixed dock, clipped diacritics, a headline that
   wraps to four lines.
5. **Second language**: correct face, no tracking, same line count as its twin, mirrored order.
6. **States**: focus ring visible on every control, selected state not by colour alone, empty state says what
   to do next, loading does not flash the wrong state.
7. **Images**: subject inside the crop at every width, no stretched or soft image, credit present.
8. **Consistency across pages**: the inner pages use the opening's tokens, radii and controls.

Write defects as "where, what, fix" in one list. Fix the list. Render again.

## Operate it, do not only look

- Change the main selection with the mouse and with the keyboard. Check the address changes and a reload
  restores the same state.
- Save an item, reload, remove it.
- Switch language from a deep link.
- Turn on reduced motion and repeat the main action.
- Record a short video of the main interaction; it is the evidence a screenshot cannot give.

## Checks that are not visual

- Lint, type check, production build, the project's tests.
- If several designs share files, run tests against an old design too.
- Exactly one `aria-current` (or checked radio) in each picker after every change. Two controls for one state
  (a header and a cell) make this easy to get wrong; assert the count in a test.
- After deploying, load the live address and repeat the main action there. A local pass is not a live pass.

## Traps met in practice

- A static export folder that a local server is serving cannot be renamed on Windows. Export each build to
  its own folder and copy into the served one.
- A not-found page built by one variant of the site may not know the routes of another variant. Rebuild all
  variants after adding one.
- A long test run can fail on timeouts rather than on defects. Re-run the failures alone before fixing code.

## What must be reported as not verified

Anything not actually run: other browser engines, real devices, screen readers, measured contrast, measured
loading speed. Say so in the report instead of implying it.
