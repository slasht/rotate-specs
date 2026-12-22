import {THIGH_BOTTOM, THIGH_TOP, TORSO_BOTTOM, TORSO_TOP, thighPoint, torsoPoint} from "./BodyShape"
import {MeshData, addVisual, childOf} from "./MeshTools"

const SURFACE = new vec4(0.6, 0.78, 1, 0.1)
const OUTLINE = new vec4(0.75, 0.88, 1, 0.42)
const SEGMENTS = 48

type Loop = (angle: number, y: number) => vec3

/** Light, see-through, real-size body outline that stands in for the user's own body. */
@component
export class StandInTorso extends BaseScriptComponent {
  @input
  material: Material

  build(): void {
    const surface = new MeshData()
    const lines = new MeshData()
    this.addPart(surface, lines, torsoPoint, TORSO_TOP, TORSO_BOTTOM, 6)
    this.addPart(surface, lines, (a, y) => thighPoint("left", a, y), THIGH_TOP, THIGH_BOTTOM, 5)
    this.addPart(surface, lines, (a, y) => thighPoint("right", a, y), THIGH_TOP, THIGH_BOTTOM, 5)
    addVisual(childOf(this.sceneObject, "TorsoSurface"), surface.build(), this.material, SURFACE, 0)
    addVisual(childOf(this.sceneObject, "TorsoOutline"), lines.build(), this.material, OUTLINE, 1)
  }

  private addPart(surface: MeshData, lines: MeshData, point: Loop, top: number, bottom: number, contours: number): void {
    // Only the half that faces the user: a see-through back would double the haze.
    const rows = 24
    const start = surface.vertices.length / 8
    for (let r = 0; r <= rows; r++) {
      const y = top + ((bottom - top) * r) / rows
      for (let s = 0; s <= SEGMENTS; s++) {
        surface.vertex(point(-Math.PI / 2 + (Math.PI * s) / SEGMENTS, y))
        if (r > 0 && s > 0) {
          const i = start + r * (SEGMENTS + 1) + s
          surface.quad(i - SEGMENTS - 2, i - 1, i, i - SEGMENTS - 1)
        }
      }
    }
    for (let c = 0; c <= contours; c++) {
      this.addContour(lines, point, top + ((bottom - top) * c) / contours)
    }
    this.addSideLine(lines, point, -Math.PI / 2, top, bottom)
    this.addSideLine(lines, point, Math.PI / 2, top, bottom)
  }

  private addContour(lines: MeshData, point: Loop, y: number): void {
    for (let s = 0; s <= SEGMENTS; s++) {
      const p = point(-Math.PI / 2 + (Math.PI * s) / SEGMENTS, y)
      const lower = lines.vertex(new vec3(p.x, y - 0.1, p.z + 0.05))
      const upper = lines.vertex(new vec3(p.x, y + 0.1, p.z + 0.05))
      if (s > 0) lines.quad(lower - 2, lower, upper, upper - 2)
    }
  }

  private addSideLine(lines: MeshData, point: Loop, angle: number, top: number, bottom: number): void {
    const steps = 24
    for (let i = 0; i <= steps; i++) {
      const p = point(angle, top + ((bottom - top) * i) / steps)
      const a = lines.vertex(new vec3(p.x - 0.15, p.y, p.z))
      const b = lines.vertex(new vec3(p.x + 0.15, p.y, p.z))
      if (i > 0) lines.quad(a - 2, a, b, b - 2)
    }
  }
}
