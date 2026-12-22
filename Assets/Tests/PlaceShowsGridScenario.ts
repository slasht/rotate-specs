import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {RotateTestKit} from "./RotateTestKit"

/** Criterion 1: placing shows the grid, sites shaded by age, and the no-go ring. */
@component
export class PlaceShowsGridScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    if (!kit.main.placed) expect(kit.isVisible("BellyGrid"), "grid is hidden before placing").toBe(false)
    await kit.place()

    const sites = kit.main.model.sitesIn("belly")
    expect(sites.length, "two grids of 12").toBe(24)
    for (const site of sites) expect(kit.isVisible("Site_" + site.id), site.id + " visible").toBe(true)
    expect(kit.isVisible("NoGoRing"), "no-go ring visible").toBe(true)

    const used = sites
      .map((site) => ({days: kit.main.model.daysSince(site.id), shade: kit.grid.shownShade(site.id)}))
      .filter((s) => s.days !== null)
      .sort((a, b) => a.days! - b.days!)
    expect(used.length, "sample sites present").toBeGreaterThan(5)
    for (let i = 0; i < used.length; i++) {
      expect(used[i].shade, "used site is filled").toBeGreaterThan(0)
      if (i > 0 && used[i].days! > used[i - 1].days!) {
        expect(used[i].shade, "older sites are fainter").toBeLessThan(used[i - 1].shade)
      }
    }
    for (const site of sites) {
      if (kit.main.model.daysSince(site.id) === null) expect(kit.grid.shownShade(site.id), "unused is empty").toBe(0)
    }
  }
}
