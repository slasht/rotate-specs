import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {skinPoint} from "./BodyShape"
import {MeshData, addVisual, childOf, ringMesh} from "./MeshTools"
import {HISTORY_DAYS, NO_GO_RADIUS, Region, RotationModel, SITE_DIAMETER, SITE_PITCH, Site} from "./RotationModel"

const R = SITE_DIAMETER / 2
const USED = new vec4(0.78, 0.5, 1, 1)
const FREE_EDGE = new vec4(1, 1, 1, 0.5)
const HOVER_EDGE = new vec4(1, 1, 1, 1)
const NEXT = new vec4(0.1, 0.95, 1, 1)
const NO_GO = new vec4(1, 0.32, 0.12, 0.95)
const PULSE_SECONDS = 2.4

interface SiteView {
  site: Site
  body: SceneObject
  edge: RenderMeshVisual
  fill: RenderMeshVisual
  hovered: boolean
}

/** Draws one body region's sites on the skin and reports pinches on them. */
@component
export class SiteGrid extends BaseScriptComponent {
  @input
  @hint("belly or thigh")
  region: string = "belly"

  @input
  material: Material

  onSitePinched: (site: Site) => void = () => {}
  onNoGoPinched: () => void = () => {}

  private readonly views: SiteView[] = []
  private model: RotationModel
  private glow: SceneObject
  private core: RenderMeshVisual
  private halo: RenderMeshVisual
  private shownNextId: string | null = null

  build(model: RotationModel): void {
    this.model = model
    const edgeMesh = ringMesh(R - 0.16, R)
    const discMesh = ringMesh(0, R - 0.16)
    for (const site of model.sitesIn(this.region as Region)) {
      this.addSite(site, edgeMesh, discMesh)
    }
    if (this.region === "belly") this.addNoGo()

    this.glow = childOf(this.sceneObject, "NextGlow_" + this.region)
    this.halo = addVisual(childOf(this.glow, "Halo"), ringMesh(R, R + 0.75), this.material, NEXT, 5)
    this.core = addVisual(childOf(this.glow, "Core"), ringMesh(0, R), this.material, NEXT, 6)
    this.createEvent("UpdateEvent").bind(() => this.pulse())
  }

  /** Redraws every site from the model. */
  refresh(next: Site | null): void {
    for (const view of this.views) {
      const alpha = SiteGrid.shade(this.model.daysSince(view.site.id))
      view.fill.enabled = alpha > 0
      view.fill.mainPass.baseColor = new vec4(USED.x, USED.y, USED.z, alpha)
    }
    this.shownNextId = next ? next.id : null
    this.glow.enabled = next !== null
    if (next) this.placeOnSkin(this.glow, next, 0.45)
  }

  /** Fill opacity for a site's age: solid today, almost clear at 14 days, none if unused. */
  static shade(daysAgo: number | null): number {
    if (daysAgo === null || daysAgo > HISTORY_DAYS) return 0
    return 0.95 - (0.87 * daysAgo) / HISTORY_DAYS
  }

  get glowingSiteId(): string | null {
    return this.glow.enabled ? this.shownNextId : null
  }

  /** The opacity on screen right now, for tests. */
  shownShade(id: string): number {
    const view = this.views.find((v) => v.site.id === id)
    return view && view.fill.enabled ? view.fill.mainPass.baseColor.w : 0
  }

  private addSite(site: Site, edgeMesh: RenderMesh, discMesh: RenderMesh): void {
    const object = childOf(this.sceneObject, "Site_" + site.id)
    this.placeOnSkin(object, site, 0.3)
    const body = childOf(object, "Dot")
    const view: SiteView = {
      site,
      body,
      fill: addVisual(childOf(body, "Fill"), discMesh, this.material, USED, 3),
      edge: addVisual(childOf(body, "Edge"), edgeMesh, this.material, FREE_EDGE, 4),
      hovered: false
    }
    this.views.push(view)

    // The target is wider than the dot, so it is easy to aim at. It is 4 cm deep so close pinches land.
    const interactable = this.makePinchable(object, SITE_PITCH - 0.4)
    interactable.onHoverEnter.add(() => this.setHover(view, true))
    interactable.onHoverExit.add(() => this.setHover(view, false))
    interactable.onTriggerEnd.add(() => this.onSitePinched(site))
  }

  private setHover(view: SiteView, hovered: boolean): void {
    view.hovered = hovered
    view.edge.mainPass.baseColor = hovered ? HOVER_EDGE : FREE_EDGE
    const scale = hovered ? 1.25 : 1
    view.body.getTransform().setLocalScale(new vec3(scale, scale, 1))
  }

  private addNoGo(): void {
    const ring = new MeshData()
    const segments = 72
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      for (const radius of [NO_GO_RADIUS - 0.2, NO_GO_RADIUS]) {
        const skin = skinPoint("belly", "left", Math.cos(a) * radius, Math.sin(a) * radius)
        ring.vertex(skin.position.add(skin.normal.uniformScale(0.3)), skin.normal)
      }
      if (i > 0) ring.quad(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2)
    }
    addVisual(childOf(this.sceneObject, "NoGoRing"), ring.build(), this.material, NO_GO, 4)

    const navel = childOf(this.sceneObject, "NoGoZone")
    navel.getTransform().setLocalPosition(new vec3(0, 0, 0.3))
    addVisual(navel, ringMesh(0.45, 0.65), this.material, NO_GO, 4)
    this.makePinchable(navel, NO_GO_RADIUS * 1.4).onTriggerEnd.add(() => this.onNoGoPinched())
  }

  private makePinchable(object: SceneObject, size: number): Interactable {
    const collider = object.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = new vec3(size, size, 4)
    collider.shape = shape
    collider.fitVisual = false
    return object.createComponent(Interactable.getTypeName()) as Interactable
  }

  private placeOnSkin(object: SceneObject, site: Site, lift: number): void {
    const skin = skinPoint(site.region, site.side, site.u, site.v)
    const transform = object.getTransform()
    transform.setLocalPosition(skin.position.add(skin.normal.uniformScale(lift)))
    transform.setLocalRotation(quat.angleAxis(Math.atan2(skin.normal.x, skin.normal.z), vec3.up()))
  }

  private pulse(): void {
    if (!this.glow.enabled) return
    const wave = 0.5 + 0.5 * Math.sin((getTime() * Math.PI * 2) / PULSE_SECONDS)
    this.core.mainPass.baseColor = new vec4(NEXT.x, NEXT.y, NEXT.z, 0.6 + 0.4 * wave)
    this.halo.mainPass.baseColor = new vec4(NEXT.x, NEXT.y, NEXT.z, 0.15 + 0.4 * wave)
    const scale = 1 + 0.12 * wave
    this.halo.getSceneObject().getTransform().setLocalScale(new vec3(scale, scale, 1))
  }
}
