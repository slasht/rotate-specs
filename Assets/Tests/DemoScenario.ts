import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {RotateTestKit} from "./RotateTestKit"

const REST_TEXT = "Pick a site that rested longer"

/**
 * The full flow at a pace people can follow, for recording the demo video.
 * Each step prints "DEMO_STEP <name>" so captions can be timed from the log.
 */
@component
export class DemoScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    const main = kit.main
    const model = main.model

    await this.step("start", 3000)

    await kit.aimAndPinch("PlaceButton")
    expect(kit.isVisible("BellyGrid"), "grid is on the belly").toBe(true)
    await this.step("placed", 4000)

    expect(kit.grid.glowingSiteId, "the next site glows").toBe(main.nextSite!.id)
    await this.step("next_site", 4000)

    const suggested = main.nextSite!
    const used = model.sitesIn("belly").find((s) => model.daysSince(s.id) === 2)!
    await kit.aimAndPinch("Site_" + used.id)
    expect(kit.cardText, "used site").toBe(REST_TEXT)
    expect(kit.grid.glowingSiteId, "next is unchanged").toBe(suggested.id)
    // The message stays up for 4 s, then the full card returns.
    await this.step("used_site", 4000)

    await kit.aimAndPinch("NoGoZone")
    expect(kit.cardText, "no-go zone").toBe(REST_TEXT)
    await this.step("no_go", 4000)

    const free = model.sitesIn("belly").find((s) => model.isFree(s) && s.id !== suggested.id)!
    await kit.aimAndPinch("Site_" + free.id)
    expect(kit.grid.glowingSiteId, "free site becomes next").toBe(free.id)
    await this.step("free_site", 4000)

    const chimes = main.loggedChimeCount
    await kit.aimAndPinch("InjectedButton")
    expect(model.daysSince(free.id), "used today").toBe(0)
    expect(main.loggedChimeCount - chimes, "one chime").toBe(1)
    expect(main.nextSite!.side === free.side, "glow changes side").toBe(false)
    await this.step("injected", 4000)
    expect(main.infoCard.isOneLine, "card shrinks to one line").toBe(true)
    await this.step("one_line", 3000)

    await kit.aimAndPinch("SwitchButton")
    expect(main.region, "on the thighs").toBe("thigh")
    expect(kit.isVisible("BellyGrid"), "belly hidden").toBe(false)
    await this.step("thighs", 4000)

    await kit.aimAndPinch("WeekMapButton")
    expect(main.weekMap.isShowing, "week map open").toBe(true)
    await this.step("week_map", 3000)

    // The week map hides 8 s after opening, so log while it is still up.
    const thighSite = main.nextSite!
    const total = () => main.weekMap.rowTexts.reduce((sum, row) => sum + Number(row.split(": ")[1]), 0)
    const before = total()
    await kit.aimAndPinch("InjectedButton")
    expect(model.daysSince(thighSite.id), "thigh site used today").toBe(0)
    expect(total() - before, "week map counts it").toBe(1)
    await this.step("thigh_logged", 4000)

    await kit.aimAndPinch("SwitchButton")
    expect(main.region, "back on the belly").toBe("belly")
    expect(model.daysSince(free.id), "still used today").toBe(0)
    await this.step("back_to_belly", 4000)
    await this.step("end", 1000)
  }

  /** Marks the moment a step is on screen, then holds it. */
  private async step(name: string, holdMs: number): Promise<void> {
    print("DEMO_STEP " + name + " " + getTime().toFixed(2))
    await sleep(holdMs)
  }
}
