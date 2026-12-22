import {ControlRowUI} from "./ControlRowUI"
import {InfoCardUI} from "./InfoCardUI"
import {HISTORY_DAYS, Region, RotationModel, Site} from "./RotationModel"
import {SiteGrid} from "./SiteGrid"
import {StandInTorso} from "./StandInTorso"
import {WeekMapUI} from "./WeekMapUI"

const MESSAGE_SECONDS = 4
const WEEK_MAP_SECONDS = 8
const LOOK_AWAY_SECONDS = 10
const LOOK_AWAY_DEGREES = 35
const REST_MESSAGE = ["Pick a site that", "rested longer"]
const CARE_LINE = "Follow your care\nteam's advice"

/**
 * Rotate: an injection site coach. It only helps people move around their sites.
 * It gives no dose, timing or blood sugar advice.
 */
@component
export class RotateMain extends BaseScriptComponent {
  @input
  cameraObject: SceneObject
  @input
  torso: StandInTorso
  @input
  bellyGrid: SiteGrid
  @input
  thighGrid: SiteGrid
  @input
  infoCard: InfoCardUI
  @input
  weekMap: WeekMapUI
  @input
  controls: ControlRowUI
  @input
  loggedChime: AudioComponent
  @input
  attentionChime: AudioComponent

  readonly model = new RotationModel()

  region: Region = "belly"
  placed: boolean = false
  loggedChimeCount: number = 0
  attentionChimeCount: number = 0

  private next: Site | null = null
  private hasLogged: boolean = false
  private messageEndsAt: number | null = null
  private weekMapEndsAt: number | null = null
  private lookedAwayAt: number | null = null
  private attentionGiven: boolean = false

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  get nextSite(): Site | null {
    return this.next
  }

  private onStart(): void {
    this.torso.build()
    for (const grid of [this.bellyGrid, this.thighGrid]) {
      grid.build(this.model)
      grid.onSitePinched = (site) => this.chooseSite(site)
      grid.onNoGoPinched = () => this.showRestMessage()
      grid.refresh(null)
      grid.getSceneObject().enabled = false
    }
    this.infoCard.build()
    this.weekMap.build()
    this.controls.build()
    this.controls.onPlace = () => this.place()
    this.controls.onInjected = () => this.logInjection()
    this.controls.onSwitch = () => this.showRegion(this.region === "belly" ? "thigh" : "belly")
    this.controls.onWeekMap = () => this.toggleWeekMap()
    this.controls.setSwitchTarget("thighs")
    this.controls.setPlaced(false)
    for (const chime of [this.loggedChime, this.attentionChime]) {
      chime.spatialAudio.enabled = true
    }
  }

  private place(): void {
    this.placed = true
    this.controls.setPlaced(true)
    this.showRegion("belly")
  }

  private showRegion(region: Region): void {
    if (!this.placed) return
    this.region = region
    this.bellyGrid.getSceneObject().enabled = region === "belly"
    this.thighGrid.getSceneObject().enabled = region === "thigh"
    this.controls.setSwitchTarget(region === "belly" ? "thighs" : "belly")
    this.next = this.model.pickNext(region)
    this.activeGrid.refresh(this.next)
    this.showNextCard()
  }

  private get activeGrid(): SiteGrid {
    return this.region === "belly" ? this.bellyGrid : this.thighGrid
  }

  private logInjection(): void {
    if (!this.placed || !this.next) return
    this.model.log(this.next.id)
    this.hasLogged = true
    this.loggedChime.play(1)
    this.loggedChimeCount++
    this.next = this.model.pickNext(this.region)
    this.activeGrid.refresh(this.next)
    if (this.weekMap.isShowing) this.weekMap.show(this.model.weekCounts())
    if (this.next) this.showMessage("Logged.", "Next time:", this.placeName(this.next))
    else this.showMessage("Logged.", "No rested site", "here")
  }

  private chooseSite(site: Site): void {
    if (!this.model.isFree(site)) {
      this.showRestMessage()
      return
    }
    this.next = site
    this.activeGrid.refresh(site)
    this.showNextCard()
  }

  private toggleWeekMap(): void {
    if (this.weekMap.isShowing) {
      this.weekMap.hide()
      this.weekMapEndsAt = null
      return
    }
    this.weekMap.show(this.model.weekCounts())
    this.weekMapEndsAt = getTime() + WEEK_MAP_SECONDS
  }

  private showRestMessage(): void {
    this.showMessage(REST_MESSAGE[0], REST_MESSAGE[1], "")
  }

  private showMessage(title: string, second: string, third: string): void {
    this.infoCard.showFull(title, second, third, "")
    this.messageEndsAt = getTime() + MESSAGE_SECONDS
  }

  /** The full card: what is next and when it was last used. */
  private showNextCard(): void {
    this.messageEndsAt = null
    if (!this.next) {
      this.infoCard.showFull("No rested site", "Try the", "other area", CARE_LINE)
      return
    }
    const days = this.model.daysSince(this.next.id)
    const last =
      days === null ? HISTORY_DAYS + "+ days ago" : days === 1 ? "1 day ago" : days + " days ago"
    this.infoCard.showFull(
      "Next: " + this.placeName(this.next),
      this.next.num + " of " + this.model.sitesPerSide(this.region),
      "Last here:\n" + last,
      CARE_LINE
    )
  }

  private placeName(site: Site): string {
    return site.side + " " + site.band
  }

  private onUpdate(): void {
    const now = getTime()
    if (this.messageEndsAt !== null && now >= this.messageEndsAt) {
      this.messageEndsAt = null
      // After an injection the card stays small, so it keeps out of the way.
      if (this.hasLogged && this.next) this.infoCard.showLine("Next: " + this.placeName(this.next))
      else this.showNextCard()
    }
    if (this.weekMapEndsAt !== null && now >= this.weekMapEndsAt) {
      this.weekMapEndsAt = null
      this.weekMap.hide()
    }
    if (this.placed) this.watchGaze(now)
  }

  /** One soft chime from the torso if the user looks away from a waiting site for a while. */
  private watchGaze(now: number): void {
    const camera = this.cameraObject.getTransform()
    const target = this.attentionChime.getSceneObject().getTransform().getWorldPosition()
    const toTarget = target.sub(camera.getWorldPosition()).normalize()
    const looking = camera.back.dot(toTarget) > Math.cos((LOOK_AWAY_DEGREES * Math.PI) / 180)
    if (looking || !this.next) {
      this.lookedAwayAt = null
      this.attentionGiven = false
      return
    }
    if (this.lookedAwayAt === null) this.lookedAwayAt = now
    if (!this.attentionGiven && now - this.lookedAwayAt >= LOOK_AWAY_SECONDS) {
      this.attentionGiven = true
      this.attentionChime.play(1)
      this.attentionChimeCount++
    }
  }
}
