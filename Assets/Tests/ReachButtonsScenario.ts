import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {RotateTestKit} from "./RotateTestKit"

/** Extra: a simulated arm reaches or aims at every button. */
@component
export class ReachButtonsScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    const ik = createIKInteractor()
    await ik.ready
    const chimes = kit.main.loggedChimeCount
    for (const name of ["PlaceButton", "InjectedButton", "SwitchButton", "WeekMapButton"]) {
      await ik.trigger(findInteractableByName(name, undefined, true)!)
      await sleep(500)
    }
    expect(kit.main.placed, "placed").toBe(true)
    expect(kit.main.loggedChimeCount - chimes, "logged once").toBe(1)
    expect(kit.main.region, "switched").toBe("thigh")
    expect(kit.main.weekMap.isShowing, "week map open").toBe(true)
  }
}
