import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {RotateTestKit} from "./RotateTestKit"

/** Extra: a simulated arm picks a free dot and the no-go zone on the torso. */
@component
export class ReachSitesScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new RotateTestKit()
    await kit.place()
    const model = kit.main.model
    const free = model.sitesIn("belly").find((s) => model.isFree(s) && s.id !== kit.grid.glowingSiteId)!
    const ik = createIKInteractor()
    await ik.ready
    await ik.trigger(findInteractableByName("Site_" + free.id, undefined, true)!)
    await sleep(500)
    expect(kit.grid.glowingSiteId, "free site becomes next").toBe(free.id)
    await ik.trigger(findInteractableByName("NoGoZone", undefined, true)!)
    await sleep(500)
    expect(kit.cardText, "no-go zone").toBe("Pick a site that rested longer")
  }
}
