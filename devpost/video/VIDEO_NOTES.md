# Demo video notes

- **File:** `rotate_demo.mp4`, 1 min 34 s, 1920 x 1080, 30 fps, H.264, 3.9 MB, no audio track.
- **Stills:** `still_1_next_site.png`, `still_2_injected_here.png`, `still_3_week_map.png`.

## What it shows

| Time | Part |
| --- | --- |
| 0:00 | Title card |
| 0:06 | The problem and who it is for |
| 0:16 | The Lens in the Lens Studio preview, before placing |
| 0:19 | 1. Place on my belly |
| 0:26 | 2. The next site |
| 0:30 | 3. Pick a used site: "Pick a site that rested longer" |
| 0:36 | 4. Pick inside the no-go ring: same message |
| 0:43 | 5. Pick a rested site: it becomes the next site |
| 0:50 | 6. Injected here: logged, and the next site moves to the other side |
| 0:57 | The card shrinks to one line |
| 1:00 | 7. Switch to thighs |
| 1:06 | 8. Week map |
| 1:12 | 9. Log on the thigh: the week map count goes up |
| 1:19 | 10. Back to belly |
| 1:27 | End card |

The Lens part is one continuous 71 s recording at normal speed, with no cuts.

## How it was made

- The new LEAF scenario `demo` (`Assets/Tests/DemoScenario.ts`) drives the Lens. It aims at each target for 1 s, pinches it, checks the result, then holds for 3 to 4 s. The recorded run passed.
- ffmpeg recorded only the Preview area of the Lens Studio window. It used `gfxcapture` (Windows window capture) instead of `gdigrab`, because it captures one app's window and nothing else on the desktop.
- Preview background: Lens Studio's built-in "Evening Room" scene.
- Captions sit beside the Lens picture, so they never cover it.

## Issues

- **No sound.** The Lens plays a chime on "Injected here", and the scenario checks that it is triggered. The Preview recorder's audio track was silent, so the video has no audio, and a caption says so.
- **The LEAF panel did not load.** Lens Studio is waiting for someone to choose "Trust and Load" or "Block" for the LEAF plugin. The scenarios were run with a temporary runner script, which is not in the repo.
- **Pinches are simulated** by the scenario, so no hand is visible. The target highlights when aimed at.
- **Preview only.** Nothing here was recorded on real glasses. The torso is a stand-in and the history is sample data.

## Tests

All eight existing scenarios passed with these changes in place, and so did `demo`.
