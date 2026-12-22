# Devpost submission draft: Rotate

**Name:** Rotate
**Tagline:** An injection site coach that lives on your own skin, so both hands stay on the pen.

## Inspiration
People with diabetes inject insulin several times a day. Many reuse the same small patch of skin, which leads to lumpy fatty tissue (lipohypertrophy). Insulin injected there is absorbed unevenly, so blood sugar swings. Rotation charts exist on paper and in phone apps, but at the moment of injection both hands are busy: one holds the pen, the other pinches the skin.

## What it does
Rotate places a soft grid of injection sites on the belly (and the thighs). Sites used in the last 14 days are shaded by age, a ring around the navel marks "not here", and one free site glows as "next". Pinch "Injected here": the site is logged, a chime plays, and the next site lights up on the other side. Pinch any rested site to choose it instead; pick a used one and Rotate asks for a site that rested longer. "Week map" shows how many injections went to each area in 7 days. It is a rotation reminder only: no dose, timing or blood-sugar advice.

## How we built it
The idea was chosen by comparing four candidates against the judging criteria and the Round 1 and 2 galleries (see devpost/idea-choice.md). The plan-lens skill pack produced the design brief (devpost/design-brief.md), and Snap's CLAD agents built the Lens in Lens Studio 5.26 with the Spectacles Interaction Kit. An AI coding agent (Claude) did the build and the entrant reviewed it. Eight LEAF scenarios, one per done criterion plus three for timing and reach, all pass in the preview.

## Challenges
Fitting the grid, card and buttons inside the narrow field of view meant moving the stand-in torso further away than planned. Dark "used" colors vanish on an additive display, so recent sites are brighter, not darker. Reach tests with a simulated hand found three real bugs: clipped card text, dots too thin to pinch, and a button pressed by accident when pulling the hand back.

## What's next
Real body anchoring with body tracking, history that persists between sessions, arm and buttock sites, and a caregiver mode for parents who inject their children.

**Built with:** Lens Studio, Spectacles Interaction Kit, UI Kit, CLAD, LEAF, TypeScript
**Repo:** https://github.com/slasht/rotate-specs
**Video:** https://youtu.be/cgnX1ryhcXY
