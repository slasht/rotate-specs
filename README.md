# Rotate: an injection site coach for glasses

A Lens for Snap SPECS, made for Devpost's **Learn AR with SPECS** (Round 3).

People who inject insulin several times a day often reuse the same small area of skin. Over time the skin there gets lumpy (lipohypertrophy) and insulin works unevenly. Rotate puts a soft grid of injection sites on your own belly or thighs: recent sites are shaded by age, a ring around the navel says "not here", and one free site glows as "next". You pinch "Injected here", hear a chime, and the next site lights up on the other side. Both hands stay on the pen and the skin.

Rotate is a rotation reminder only. It gives no dose, timing or blood-sugar advice. Follow your care team's advice.

## Try it
1. Open `SpecsLens.esproj` in Lens Studio 5.26 or later.
2. Set the Preview to SPECS and use Interactive Preview. Look down: the grid and buttons sit below eye level.
3. Pinch (click) **Place on my belly**, then **Injected here**, **Switch to thighs** and **Week map**.

The preview has no body tracking, so a see-through stand-in torso holds the grid, and the 14-day history is sample data.

## Tests
LEAF scenarios in `Assets/Tests` cover every done criterion in the brief; all pass in the preview. See `devpost/build-report.md`.

## How it was made
- `devpost/idea-choice.md`: how the idea was chosen.
- `devpost/design-brief.md`: the design brief the Lens was built from.
- `devpost/build-report.md`: what was built, test results and known issues.
- `devpost/video/`: the demo video and notes.

Built with Lens Studio, the Spectacles Interaction Kit and Snap's CLAD agent tools. An AI coding agent (Claude) drafted the brief and built the Lens; the entrant reviewed and approved it.

## License
MIT
