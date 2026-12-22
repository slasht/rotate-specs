import {ElementContent} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"

export interface CardLine {
  name: string
  height: number
  textSize: number
  color: vec4
}

export const LIGHT = new vec4(1, 1, 1, 1)
export const SOFT = new vec4(0.78, 0.88, 1, 1)
export const CYAN = new vec4(0.35, 0.97, 1, 1)

/** Builds a text card on an authored scene object: one backing plate, a column of lines on top. */
export function buildCard(host: SceneObject, width: number, height: number, lines: CardLine[]): ElementContent[] {
  new CanvasController(host).ensure(new vec2(width, height))

  const plate = createChildSceneObjectWithParentLayer("Plate", host)
  const backing = plate.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
  backing.size = new vec2(width, height)
  backing.cornerRadius = 1.2
  backing.backgroundColor = new vec4(0.09, 0.14, 0.2, 1)
  backing.initialize()
  backing.border = true
  backing.borderSize = 0.12
  backing.borderColor = new vec4(0.45, 0.75, 0.9, 1)

  const column = createChildSceneObjectWithParentLayer("Column", host)
  column.getTransform().setLocalPosition(new vec3(0, 0, 0.3))
  const flex = column.createComponent(FlexLayout.getTypeName()) as FlexLayout
  flex.direction = FlexDirection.Column
  flex.width = width
  flex.height = height
  flex.justifyContent = FlexJustify.Center
  flex.alignItems = FlexAlign.Center

  const contents = lines.map((line) => {
    const object = createChildSceneObjectWithParentLayer(line.name, column)
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth = width - 1.5
    item.overrideHeight = line.height
    item.flexShrink = 0
    const content = addContentToElement(object, {
      text: "",
      textSize: line.textSize,
      sizeOverride: new vec2(width - 1.5, line.height)
    })
    content.useTextColorOverride = true
    content.textColorOverride = line.color
    return content
  })
  flex.refreshChildren()
  return contents
}
