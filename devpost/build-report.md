# Build report: Rotate, an insulin injection site coach

Built from `devpost/design-brief.md` on 22 Dec 2026 with Lens Studio 5.26.0, for SPECS. The project is saved.

**Result:** all five done criteria have a LEAF test, and all five pass in the preview. Nothing has been tried on real glasses.

## What was built

- **Stand-in torso:** a real-size, see-through outline of a torso and thighs in front of the user.
- **Belly grid:** two 4 x 3 grids beside the navel. Sites are 3 cm across and 2.5 cm apart, with a 5 cm red-orange no-go ring.
- **Thigh grids:** two 3 x 3 grids with their own history.
- **Site shading:** solid for today, fading to almost clear at 14 days. The history is hard-coded sample data.
- **Next site:** a cyan dot with a slow pulse. It picks the longest-rested free site on the other side from last time.
- **Info card:** next site, its number, when it was last used, and "Follow your care team's advice".
- **Messages:** "Logged. Next time: ..." shows for 4 s, then the card shrinks to one line.
- **Buttons:** "Place on my belly", "Injected here", "Switch to thighs" / "Switch to belly" and "Week map". Each is 8.4 x 5 cm.
- **Week map:** a 7-day count per area. It hides after 8 s or on a second pinch.
- **Sound:** a soft chime from the belly on logging, and one from the torso if the user looks away for 10 s while a site is waiting.

It gives no dose, timing or blood-sugar advice, and does not record, identify or follow people.

Scripts are in `Assets/Scripts`, tests in `Assets/Tests`.

## LEAF tests

| Test | Covers | Result |
| --- | --- | --- |
| `c1_place_shows_grid` | Criterion 1: grid, shading by age, no-go ring | Pass |
| `c2_next_site_is_safe` | Criterion 2: one glow, outside the ring, rested more than 7 days | Pass |
| `c3_injected_logs_site` | Criterion 3: marked as used today, chime plays, glow changes side | Pass |
| `c4_pick_site` | Criterion 4: free dot becomes next; used and no-go sites show the message | Pass |
| `c5_thighs_and_week_map` | Criterion 5: thigh grids and history, 7-day counts | Pass |
| `extra_timed_cards` | 4 s message and 8 s week map | Pass |
| `extra_reach_buttons` | A simulated arm presses all four buttons | Pass |
| `extra_reach_sites` | A simulated arm picks a dot and the no-go zone | Pass |

**How they were run:** the LEAF panel did not load (`leaf_status` reports the plugin as not installed, although the Leaf 4.0.1 package is). The tests ran through the Leaf package's own scenario manager instead, using a temporary runner script that has been removed. The results come from its PASSED lines in the Lens Studio log. All eight passed in both the hidden preview and the visible "Preview 1". They ran one after another in the same session, not with a reset before each.

To run them from the LEAF panel, check that the LEAF plugin is enabled and trusted in Plugin Manager.

## Done criteria with no test

None. These details from the brief have no LEAF test:

- **Look-away chime:** checked by hand in the preview. It played after about 10 s.
- **Button and dot highlight when aimed at:** built, but not checked on screen.
- **How the chimes sound:** tests confirm that they play, not how they sound.
- **Text legibility and card clipping:** checked by eye in screenshots.

## Problems found and fixed during testing

- Text on the info card was cut off ("Next: right" instead of "Next: right upper").
- Site dots and the no-go zone ignored close pinches because their touch area was too thin. The first LEAF run did not catch this.
- A hand pulling back from "Injected here" could brush "Place on my belly" and wipe the logged message. A different button is now ignored for 1 s after a press.

## Differences from the brief

- **Distance:** the torso stands 110 cm away, not 30 cm, so the grid, card and buttons fit in the display together. The buttons are 20 cm in front of it, about 90 cm forward of the user, so they are normally aimed at from a distance.
- **Info card position:** centered about 24 cm right of the navel, not 20 cm, to clear the torso.
- **Text size:** letters are about 1 cm tall, not 2 cm. Larger text did not fit beside the torso.
- **Recent sites look brighter, not darker**, because dark colors disappear on this display.
- **Last-used text:** a site with no use in the sample history shows "14+ days ago".

## Known issues

- The user has to look down to see the grid and buttons. Looking straight ahead shows only the upper torso, and the thighs need a further look down.
- The info card sits close to the right edge of the display.
- The log shows deprecation warnings from the InteractionKit and UIKit packages. It also sometimes shows a Lens Studio audio error, "Can not Set Media Type for Sink Writer"; the cause was not investigated.
- `LeafIndex` and the Leaf and Bitmoji 3D packages are only for testing. The preview tools also added an `AiPreviewAgent Handler` object. Consider removing them all before publishing.
- Lens Studio is not signed in for SPECS, which publishing needs.
- The work was done directly in the project folder, not in a git worktree, because the repo has no commits yet. Nothing has been committed.

## What is proven

- **Logic proven:** placing, logging, choosing a site, side switching, thighs, week map and timers.
- **Feel unproven:** comfort, real hand tracking, reading the text on real glasses, and anchoring to a real body.
