import {ElementContent} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {CYAN, LIGHT, SOFT, buildCard} from "./CardBuilder"

const CARD_WIDTH = 14

/** The card beside the belly. Shows either the full card or a single line. */
@component
export class InfoCardUI extends BaseScriptComponent {
  @input
  fullCard: SceneObject

  @input
  lineCard: SceneObject

  private full: ElementContent[] = []
  private line: ElementContent[] = []

  build(): void {
    this.full = buildCard(this.fullCard, CARD_WIDTH, 17.5, [
      {name: "InfoTitle", height: 3, textSize: 57, color: CYAN},
      {name: "InfoSite", height: 2.7, textSize: 58, color: LIGHT},
      {name: "InfoLast", height: 4.8, textSize: 52, color: LIGHT},
      {name: "InfoCare", height: 4.2, textSize: 46, color: SOFT}
    ])
    this.line = buildCard(this.lineCard, CARD_WIDTH, 3.6, [
      {name: "InfoLine", height: 2.8, textSize: 55, color: CYAN}
    ])
    this.hide()
  }

  hide(): void {
    this.fullCard.enabled = false
    this.lineCard.enabled = false
  }

  showFull(title: string, second: string, third: string, footer: string): void {
    const texts = [title, second, third, footer]
    this.full.forEach((content, i) => (content.text = texts[i]))
    this.fullCard.enabled = true
    this.lineCard.enabled = false
  }

  showLine(text: string): void {
    this.line[0].text = text
    this.fullCard.enabled = false
    this.lineCard.enabled = true
  }

  /** Everything the card says right now, for tests. */
  get visibleText(): string {
    if (this.fullCard.enabled) return this.full.map((c) => c.text).filter((t) => t !== "").join("\n")
    return this.lineCard.enabled ? this.line[0].text : ""
  }

  get isOneLine(): boolean {
    return this.lineCard.enabled
  }
}
