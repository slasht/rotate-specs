import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {RotateTestKit} from "./RotateTestKit"

/** Criterion 5: thighs have their own grids and history; the week map counts 7 days per area. */
@component
export class ThighsAndWeekMapScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    await kit.place()
    const model = kit.main.model
    await kit.pinch("SwitchButton")
    expect(kit.isVisible("BellyGrid"), "belly hidden").toBe(false)
    const sites = model.sitesIn("thigh")
    expect(sites.length, "two grids of 9").toBe(18)
    for (const site of sites) expect(kit.isVisible("Site_" + site.id), site.id + " visible").toBe(true)
    const used = sites.filter((s) => model.daysSince(s.id) !== null)
    expect(used.length, "thigh history").toBeGreaterThan(3)
    for (const site of used) expect(kit.grid.shownShade(site.id), site.id + " filled").toBeGreaterThan(0)
    expect(kit.grid.glowingSiteId!.charAt(0), "a thigh site glows").toBe("T")

    const count = (prefix: string) => {
      const row = kit.main.weekMap.rowTexts.find((t) => t.indexOf(prefix + ": ") === 0)
      return row ? Number(row.split(": ")[1]) : NaN
    }
    if (kit.main.weekMap.isShowing) await kit.pinch("WeekMapButton")
    await kit.pinch("WeekMapButton")
    expect(kit.main.weekMap.isShowing, "week map visible").toBe(true)
    expect(kit.main.weekMap.rowTexts.length, "one row per area").toBe(4)
    const side = kit.main.nextSite!.side
    const thigh = count("Thigh " + side)
    const belly = count("Belly left") + count("Belly right")
    await kit.pinch("InjectedButton")
    expect(count("Thigh " + side) - thigh, "today's injection is counted").toBe(1)
    expect(count("Belly left") + count("Belly right"), "belly count unchanged").toBe(belly)

    await kit.pinch("WeekMapButton")
    expect(kit.main.weekMap.isShowing, "second pinch hides it").toBe(false)
    await kit.pinch("SwitchButton")
    expect(kit.isVisible("BellyGrid"), "back to belly").toBe(true)
  }
}
