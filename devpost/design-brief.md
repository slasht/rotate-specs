---
status: approved
---

# Design brief: Rotate, an insulin injection site coach

<!-- Process note: Tomer asked his AI agent to run the plan-lens interview for him and to judge and pick the best idea. The agent compared four ideas against the judging criteria and the Round 1 and 2 galleries, picked this one, and drafted these answers from the design rules and preview limits. Tomer delegated the decision on 22 Dec 2026. Values the agent picked without a human choice are marked (default). -->

## The one spatial moment
I hold an insulin pen in one hand and pinch a fold of skin with the other. On my belly I see a soft grid of injection sites: the ones I used in the last two weeks are shaded, a ring around my navel says "not here", and one site glows as "next". I inject there, pinch "Injected here", hear a chime, and the grid updates. I never pick up a phone with a needle in my hand.

## Why it belongs on glasses
- Uses: draws in the world, leaves your body free.
- Why it's better than the phone or laptop version: both hands are busy with the pen and the pinched skin, and the information belongs on the body itself. A phone app shows a cartoon body; you still have to map it to your own skin while holding a needle.
- Who it's for: people with diabetes who inject insulin several times a day, and parents who inject their children. Reusing the same small area causes lumpy skin (lipohypertrophy), and insulin then acts unevenly.

## Product or overlay
- Type: overlay: it responds to the user's own body.
- What the real version would sense: where the belly or thigh is, and which site was just used.
- Stand-in for the preview: a "Place on my belly" button anchors the site grid on a simple real-size stand-in torso (a light, semi-transparent outline shape) in front of the user. Injection history comes from hard-coded sample data for the last 14 days, because the preview does not keep data between sessions.

## Where things live
- Where the user is looking during the main task: down at their own belly, about 35 cm below eye level and 30 cm in front.
- Stand-in torso: standing in front of the user at real size, belly area facing the user (default).
- Site grid: on the belly, two areas left and right of the navel, 4 x 3 sites each, sites 3 cm across and 2.5 cm apart (default).
- No-go ring: 5 cm radius around the navel, thin red-orange outline (default).
- Next site: a glowing cyan dot with a slow pulse.
- Used sites: filled dots; darker for recent days, fading to almost clear at 14 days.
- Info card ("Next: left lower, 2 of 12. Last here: 9 days ago"): 20 cm to the right of the belly, at belly height, light text about 2 cm tall.
- Buttons ("Place on my belly", "Injected here", "Switch to thighs", "Week map"): a row 20 cm in front of the torso at waist height, each at least 6 cm wide.

## Hands and input
- Place the grid: pinch "Place on my belly".
- Log an injection: pinch "Injected here" (logs the glowing site).
- Choose a different site: pinch any free site dot to make it the next site (default).
- Switch areas: pinch "Switch to thighs" (two thigh grids, 3 x 3 each (default)) or "Switch to belly".
- Week view: pinch "Week map" to show a small summary card of how many injections went to each area in 7 days.
- Targets are big and highlight when aimed at.
- Voice: none.

## When things show
- Grid, no-go ring and next site: show after placing; stay while the user injects.
- Info card: shows after placing; after logging it shows "Logged. Next time: right upper" for 4 s (default), then shrinks to one line.
- Week map card: shows only when asked, hides after 8 s or on a second pinch.
- Done: after "Injected here" the site turns to "used today", a soft chime plays from the belly, and the next site starts to glow on the other side (rotation rule: alternate sides, keep 2.5 cm from recent sites).
- If something needs attention out of view: a soft chime from the torso's position.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Pinching "Place on my belly" shows the site grid on the torso, with sample sites from the last 14 days shaded by age and the no-go ring around the navel.
2. One free site glows as "next", and it is not inside the no-go ring and not on a site used in the last 7 days.
3. Pinching "Injected here" marks that site as used today, plays a chime, and moves the glow to a site on the other side.
4. Pinching a free site dot makes it the next site; pinching a used or no-go site shows "Pick a site that rested longer".
5. "Switch to thighs" shows the thigh grids with their own history; "Week map" shows a 7-day count per area.

## Out of scope
- Any dose, timing or blood-sugar advice. This is a rotation reminder only.
- Real body tracking and real injection detection.
- Saving history between sessions (sample data only in this version).
- Arms and buttocks sites.

## Risks and open questions
- Real body anchoring needs body tracking; feel unproven on real glasses.
- Medical content: keep text to rotation habits only, and add a line "Follow your care team's advice" on the first card.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
