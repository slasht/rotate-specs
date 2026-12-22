import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {ElementContent} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"

const BUTTON_WIDTH = 8.4
const BUTTON_HEIGHT = 5
const GAP = 1
/** A hand pulling back from one button can brush its neighbor. Ignore other buttons for this long. */
const BRUSH_GUARD_SECONDS = 1

/** The row of four buttons in front of the torso. */
@component
export class ControlRowUI extends BaseScriptComponent {
  @input
  placeHost: SceneObject
  @input
  injectedHost: SceneObject
  @input
  switchHost: SceneObject
  @input
  weekMapHost: SceneObject

  onPlace: () => void = () => {}
  onInjected: () => void = () => {}
  onSwitch: () => void = () => {}
  onWeekMap: () => void = () => {}

  private lastPressed: SceneObject | null = null
  private lastPressedAt: number = 0
  private injected: Button
  private switcher: Button
  private weekMap: Button
  private switchLabel: ElementContent

  build(): void {
    const flex = this.sceneObject.createComponent(FlexLayout.getTypeName()) as FlexLayout
    flex.direction = FlexDirection.Row
    flex.width = BUTTON_WIDTH * 4 + GAP * 3
    flex.height = BUTTON_HEIGHT
    flex.columnGap = GAP
    flex.justifyContent = FlexJustify.Center
    flex.alignItems = FlexAlign.Center

    this.addButton(this.placeHost, "Place on\nmy belly", "Secondary", () => this.onPlace())
    this.injected = this.addButton(this.injectedHost, "Injected\nhere", "Primary", () => this.onInjected())
    this.switcher = this.addButton(this.switchHost, "", "Secondary", () => this.onSwitch())
    this.weekMap = this.addButton(this.weekMapHost, "Week\nmap", "Secondary", () => this.onWeekMap())
    this.switchLabel = this.switchHost.getComponent(ElementContent.getTypeName()) as ElementContent
    flex.refreshChildren()
  }

  /** The other three buttons do nothing useful until the grid is placed. */
  setPlaced(placed: boolean): void {
    this.injected.inactive = !placed
    this.switcher.inactive = !placed
    this.weekMap.inactive = !placed
  }

  setSwitchTarget(target: string): void {
    this.switchLabel.text = "Switch to\n" + target
  }

  private addButton(host: SceneObject, label: string, style: string, onPress: () => void): Button {
    const item = host.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth = BUTTON_WIDTH
    item.overrideHeight = BUTTON_HEIGHT
    item.flexShrink = 0
    const button = host.createComponent(Button.getTypeName()) as Button
    button.setVariant({theme: "System3", shape: "Rectangle", style: style as any})
    button.size = new vec3(BUTTON_WIDTH, BUTTON_HEIGHT, 1)
    button.initialize()
    addContentToElement(host, {text: label, textSize: 44})
    button.onTriggerUp.add(() => this.press(host, onPress))
    return button
  }

  private press(host: SceneObject, onPress: () => void): void {
    const now = getTime()
    const brushed = this.lastPressed !== null && this.lastPressed !== host && now - this.lastPressedAt < BRUSH_GUARD_SECONDS
    if (brushed) return
    this.lastPressed = host
    this.lastPressedAt = now
    onPress()
  }
}
