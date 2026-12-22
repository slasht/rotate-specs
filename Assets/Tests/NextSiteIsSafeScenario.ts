import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {RotateTestKit} from "./RotateTestKit"

/** Criterion 2: one site glows, outside the ring and not used in the last 7 days. */
@component
export class NextSiteIsSafeScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    await kit.place()
    const id = kit.grid.glowingSiteId
    expect(id !== null, "a site glows").toBe(true)
    expect(kit.isVisible("NextGlow_belly"), "glow visible").toBe(true)
    expect(kit.isVisible("NextGlow_thigh"), "only one glow").toBe(false)
    expect(kit.distance("NextGlow_belly", "Site_" + id), "glow sits on its site").toBeLessThan(0.5)
    // 5 cm ring plus the dot's own 1.5 cm radius.
    expect(kit.distance("NextGlow_belly", "NoGoZone"), "outside the no-go ring").toBeGreaterThan(6.5)
    const days = kit.main.model.daysSince(id!)
    expect(days === null || days > 7, "rested more than 7 days").toBe(true)
  }
}
