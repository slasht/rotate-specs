import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep, waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {RotateTestKit} from "./RotateTestKit"

/** Extra: the logged message lasts 4 s, then one line; the week map hides after 8 s. */
@component
export class TimedCardsScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    await kit.place()
    if (kit.main.weekMap.isShowing) await kit.pinch("WeekMapButton")
    await kit.pinch("WeekMapButton")
    const opened = getTime()
    await kit.pinch("InjectedButton")
    const logged = getTime()
    await sleep(2500)
    expect(kit.main.infoCard.isOneLine, "message still up").toBe(false)
    await waitUntil(() => kit.main.infoCard.isOneLine, 4000)
    expect(getTime() - logged, "message time").toBeCloseTo(4, 0)
    expect(kit.main.weekMap.isShowing, "week map still up").toBe(true)
    await waitUntil(() => !kit.main.weekMap.isShowing, 6000)
    expect(getTime() - opened, "week map time").toBeCloseTo(8, 0)
  }
}
