/**
 * Injection site rotation logic. No scene access, so it can be tested on its own.
 *
 * "Left" and "right" are the user's own left and right, as seen looking down at
 * their body. All lengths are centimeters measured along the skin.
 */
export type Region = "belly" | "thigh"
export type Side = "left" | "right"

export const SITE_DIAMETER = 3
export const SITE_GAP = 2.5
export const SITE_PITCH = SITE_DIAMETER + SITE_GAP
export const NO_GO_RADIUS = 5
/** A site needs more than this many days of rest before it is offered again. */
export const REST_DAYS = 7
/** Shading fades to almost clear at this age. */
export const HISTORY_DAYS = 14

export interface Site {
  id: string
  region: Region
  side: Side
  /** 1-based number within its side, counted row by row from the top left. */
  num: number
  /** "upper", "middle" or "lower" */
  band: string
  /** Position along the skin: from the navel (belly) or the thigh's center line. */
  u: number
  v: number
}

export interface Injection {
  siteId: string
  daysAgo: number
}

export interface AreaCount {
  label: string
  count: number
}

/** Hard-coded sample data for the last 14 days, oldest first. Nothing is saved between sessions. */
const SAMPLE_HISTORY: [string, number][] = [
  ["BR11", 14], ["TR7", 13], ["BL10", 13], ["BR6", 12], ["TL8", 12], ["BL7", 11], ["BR1", 10],
  ["TR4", 10], ["BL3", 9], ["TL3", 9], ["BR9", 8], ["BL2", 8], ["BL9", 6], ["TR6", 6],
  ["BR8", 5], ["BL6", 5], ["TL5", 4], ["BR5", 4], ["BL4", 3], ["TR2", 3], ["BR3", 2],
  ["BL11", 2], ["TL1", 1], ["BR12", 1], ["BL1", 1], ["BR2", 0]
]

export class RotationModel {
  readonly sites: Site[] = []
  private readonly history: Injection[] = SAMPLE_HISTORY.map(([siteId, daysAgo]) => ({siteId, daysAgo}))
  private readonly byId = new Map<string, Site>()

  constructor() {
    // Belly: 3 columns by 4 rows each side. The inner column clears the no-go ring.
    const inner = NO_GO_RADIUS + SITE_DIAMETER / 2 + 0.5
    this.addGrid("belly", "left", "BL", 3, 4, -(inner + SITE_PITCH))
    this.addGrid("belly", "right", "BR", 3, 4, inner + SITE_PITCH)
    // Thighs: 3 x 3 each, centered on each thigh.
    this.addGrid("thigh", "left", "TL", 3, 3, 0)
    this.addGrid("thigh", "right", "TR", 3, 3, 0)
  }

  private addGrid(region: Region, side: Side, prefix: string, cols: number, rows: number, centerU: number): void {
    const bands = rows === 3 ? ["upper", "middle", "lower"] : ["upper", "upper", "lower", "lower"]
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const num = row * cols + col + 1
        const site: Site = {
          id: prefix + num,
          region,
          side,
          num,
          band: bands[row],
          u: centerU + (col - (cols - 1) / 2) * SITE_PITCH,
          v: ((rows - 1) / 2 - row) * SITE_PITCH
        }
        this.sites.push(site)
        this.byId.set(site.id, site)
      }
    }
  }

  site(id: string): Site | null {
    return this.byId.get(id) ?? null
  }

  sitesIn(region: Region): Site[] {
    return this.sites.filter((s) => s.region === region)
  }

  sitesPerSide(region: Region): number {
    return this.sites.filter((s) => s.region === region && s.side === "left").length
  }

  /** Days since the last injection here, or null when there is none in the history. */
  daysSince(id: string): number | null {
    let best: number | null = null
    for (const entry of this.history) {
      if (entry.siteId === id && (best === null || entry.daysAgo < best)) best = entry.daysAgo
    }
    return best
  }

  isInNoGo(site: Site): boolean {
    return site.region === "belly" && Math.sqrt(site.u * site.u + site.v * site.v) < NO_GO_RADIUS + SITE_DIAMETER / 2
  }

  private usedRecently(site: Site): boolean {
    const days = this.daysSince(site.id)
    return days !== null && days <= REST_DAYS
  }

  /** A site the user may pick: rested, outside the no-go ring, and clear of recent sites. */
  isFree(site: Site): boolean {
    if (this.isInNoGo(site) || this.usedRecently(site)) return false
    return this.sites.every((other) => {
      if (other === site || other.region !== site.region || other.side !== site.side) return true
      if (!this.usedRecently(other)) return true
      const du = other.u - site.u
      const dv = other.v - site.v
      return Math.sqrt(du * du + dv * dv) - SITE_DIAMETER >= SITE_GAP - 0.01
    })
  }

  /** The side of the most recent injection in this region. */
  lastSide(region: Region): Side | null {
    let latest: Injection | null = null
    for (const entry of this.history) {
      if (this.site(entry.siteId)?.region !== region) continue
      if (latest === null || entry.daysAgo <= latest.daysAgo) latest = entry
    }
    return latest ? this.site(latest.siteId)!.side : null
  }

  /** The longest-rested free site, on the other side from last time when possible. */
  pickNext(region: Region): Site | null {
    const wanted: Side = this.lastSide(region) === "left" ? "right" : "left"
    const free = this.sitesIn(region).filter((s) => this.isFree(s))
    const rest = (s: Site) => this.daysSince(s.id) ?? HISTORY_DAYS + 1
    free.sort((a, b) => {
      if (a.side !== b.side) return a.side === wanted ? -1 : 1
      return rest(b) - rest(a) || a.num - b.num
    })
    return free.length > 0 ? free[0] : null
  }

  log(id: string): void {
    this.history.push({siteId: id, daysAgo: 0})
  }

  /** Injections per area over seven days: today and the six days before. */
  weekCounts(): AreaCount[] {
    const count = (region: Region, side: Side) =>
      this.history.filter((entry) => {
        const site = this.site(entry.siteId)!
        return entry.daysAgo < 7 && site.region === region && site.side === side
      }).length
    return [
      {label: "Belly left", count: count("belly", "left")},
      {label: "Belly right", count: count("belly", "right")},
      {label: "Thigh left", count: count("thigh", "left")},
      {label: "Thigh right", count: count("thigh", "right")}
    ]
  }
}
