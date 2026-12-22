import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {RotateTestKit} from "./RotateTestKit"

/** Criterion 3: logging marks the site as used today, chimes, and moves the glow to the other side. */
@component
export class InjectedLogsSiteScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    await kit.place()
    const before = kit.main.nextSite!
    const chimes = kit.main.loggedChimeCount
    const shade = kit.grid.shownShade(before.id)
    await kit.pinch("InjectedButton")

    expect(kit.main.model.daysSince(before.id), "used today").toBe(0)
    expect(kit.grid.shownShade(before.id), "dot is darker now").toBeGreaterThan(shade)
    expect(kit.main.loggedChimeCount - chimes, "one chime").toBe(1)
    expect(kit.main.loggedChime.isPlaying(), "chime is playing").toBe(true)

    const after = kit.main.nextSite!
    expect(after.side === before.side, "glow changes side").toBe(false)
    expect(kit.grid.glowingSiteId, "glow matches the next site").toBe(after.id)
    expect(kit.distance("NextGlow_belly", "Site_" + after.id), "glow moved").toBeLessThan(0.5)
    expect(kit.cardText).toBe("Logged. Next time: " + after.side + " " + after.band)
  }
}
