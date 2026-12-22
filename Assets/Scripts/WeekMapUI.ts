import {ElementContent} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {CYAN, LIGHT, buildCard} from "./CardBuilder"
import {AreaCount} from "./RotationModel"

/** Small summary of how many injections each area had in seven days. */
@component
export class WeekMapUI extends BaseScriptComponent {
  @input
  card: SceneObject

  private rows: ElementContent[] = []

  build(): void {
    const row = (name: string) => ({name, height: 2.5, textSize: 54, color: LIGHT})
    const contents = buildCard(this.card, 24, 15, [
      {name: "WeekTitle", height: 3, textSize: 60, color: CYAN},
      row("WeekRow1"),
      row("WeekRow2"),
      row("WeekRow3"),
      row("WeekRow4")
    ])
    contents[0].text = "Last 7 days"
    this.rows = contents.slice(1)
    this.hide()
  }

  show(counts: AreaCount[]): void {
    counts.forEach((area, i) => (this.rows[i].text = area.label + ": " + area.count))
    this.card.enabled = true
  }

  hide(): void {
    this.card.enabled = false
  }

  get isShowing(): boolean {
    return this.card.enabled
  }

  get rowTexts(): string[] {
    return this.rows.map((r) => r.text)
  }
}
