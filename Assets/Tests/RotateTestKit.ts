import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {DEFAULT_EVENT_TIMEOUT_MS, findSceneObjectByName, sleep, waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {RotateMain} from "../Scripts/RotateMain"
import {SiteGrid} from "../Scripts/SiteGrid"

/** Shared steps for the scenarios. Pinches go through real Interactables; the rest only reads state. */
export class RotateTestKit {
  readonly main = findSceneObjectByName("RotateExperience")!.getComponent(RotateMain.getTypeName()) as RotateMain
  private readonly interactor = new DefaultLeafInteractor()

  constructor() {
    this.interactor.eventTimeoutMs = DEFAULT_EVENT_TIMEOUT_MS
  }

  /** Waits first, because the button row ignores a different button for 1 s after a press. */
  async pinch(name: string): Promise<void> {
    await sleep(1100)
    await waitUntil(() => !!findInteractableByName(name, undefined, true), 5000)
    await this.interactor.trigger(findInteractableByName(name, undefined, true)!)
    await sleep(200)
  }

  /** Holds the aim long enough to see the target highlight, then pinches. For the demo. */
  async aimAndPinch(name: string): Promise<void> {
    await this.interactor.hover(findInteractableByName(name, undefined, true)!, 1000)
    await this.pinch(name)
  }

  /** Scenarios may share one running Lens, so each starts by placing the belly grid again. */
  async place(): Promise<void> {
    await this.pinch("PlaceButton")
  }

  get grid(): SiteGrid {
    return this.main.region === "belly" ? this.main.bellyGrid : this.main.thighGrid
  }

  get cardText(): string {
    return this.main.infoCard.visibleText.split("\n").join(" ")
  }

  isVisible(name: string): boolean {
    const object = findSceneObjectByName(name)
    return !!object && object.isEnabledInHierarchy
  }

  distance(a: string, b: string): number {
    const at = (name: string) => findSceneObjectByName(name)!.getTransform().getWorldPosition()
    return at(a).distance(at(b))
  }
}
