import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {RotateTestKit} from "./RotateTestKit"

const REST_TEXT = "Pick a site that rested longer"

/** Criterion 4: a free dot becomes next; a used or no-go site shows the rest message. */
@component
export class PickSiteScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    await kit.place()
    const model = kit.main.model
    const free = model.sitesIn("belly").find((s) => model.isFree(s) && s.id !== kit.grid.glowingSiteId)!
    await kit.pinch("Site_" + free.id)
    expect(kit.grid.glowingSiteId, "free site becomes next").toBe(free.id)
    expect(kit.cardText.indexOf("Next: " + free.side + " " + free.band), "card names it").toBe(0)

    const used = model.sitesIn("belly").find((s) => {
      const days = model.daysSince(s.id)
      return days !== null && days < 7
    })!
    await kit.pinch("Site_" + used.id)
    expect(kit.cardText, "used site").toBe(REST_TEXT)
    expect(kit.grid.glowingSiteId, "next is unchanged").toBe(free.id)

    await kit.place()
    const next = kit.grid.glowingSiteId
    expect(kit.cardText === REST_TEXT, "message cleared").toBe(false)
    await kit.pinch("NoGoZone")
    expect(kit.cardText, "no-go zone").toBe(REST_TEXT)
    expect(kit.grid.glowingSiteId, "next is unchanged").toBe(next)
  }
}
