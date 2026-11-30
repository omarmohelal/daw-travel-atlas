# Visual analysis: what to record per reference

Fill this in while the page is open. A reference recorded from memory afterwards is a guess.

## Record sheet

```
### <n>. <Name> (category: in-category | adjacent | single pattern)
- URL: <listing> ; preview inspected: <live demo or video URL>
- Evidence level: live DOM | video preview | listing only
- Strong move [seen|measured|tested]: the one composition or interaction worth taking, in one sentence
- Images [..]: aspect ratios, where the subject sits in the frame, what part is kept clear for text
- Type [..]: families and roles; sizes in px for h1, h2, item title, body, label; weight; line height; tracking
- Rhythm [..]: section heights in screens, how one section hands over to the next (cut, overlap, fixed scene)
- Motion [..]: what moves, on what trigger, roughly how long
- Mobile [..]: what changes at phone width, or "not verified"
- Adaptation: one precise use in this product, naming the screen it goes to
- Needs: assets and implementation work the adaptation requires
```

Tags: **seen** means visible in a screenshot or frame. **measured** means read with `getComputedStyle` or
element boxes. **tested** means you operated the control and saw the result. Use the weakest tag that is
true.

## How to measure quickly on a live page

- Type: `getComputedStyle(el)` for `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`.
- Proportion: `el.getBoundingClientRect()` width over height, and the section's height over the viewport's.
- Rhythm: `offsetTop` of each section divided by the viewport height gives "screens".
- Mobile: emulate a 390 px viewport. If the tool cannot, load the demo in a 390 px iframe and confirm the
  layout actually changed (check `scrollWidth`); if it did not, write "not verified".

## After ten: patterns that repeat

Write a short numbered list of what the strongest references share, with ranges and counts, for example
"hero display 64 to 108 px, weight 400 to 500, line height 0.95 to 1.05 (three live sites)". Ranges give the
build its starting numbers. A pattern that appears once is an idea; one that appears in most is a convention
readers already understand.

## Reading a reference without copying it

Ask what job the move does, then give that job to the product's own content. A "polaroid pile of
destinations" is doing "show every option at once, let one come forward". In the worked example that job was
done by a table of nine photographs, because the product is exactly three places at three hours. The job
transferred. The polaroids did not.
