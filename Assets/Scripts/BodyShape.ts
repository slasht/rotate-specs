/**
 * Shape of the stand-in body, in centimeters. The origin is the navel on the
 * skin, +Z points out of the belly toward the user.
 */
import {Region, Side} from "./RotationModel"

export interface SkinPoint {
  position: vec3
  normal: vec3
}

export interface Section {
  halfWidth: number
  depth: number
}

export const TORSO_TOP = 34
export const TORSO_BOTTOM = -19
export const THIGH_TOP = -20
export const THIGH_BOTTOM = -60
export const THIGH_GRID_Y = -39
export const THIGH_X = 10
export const THIGH_RADIUS = 9
/** Depth of the body's middle plane behind the navel. */
export const BODY_CENTER_Z = -12

// Slightly squared ellipse: flatter in front than a plain one, like a belly.
const EXPONENT = 2 / 2.5
// Rows of [height, half width, depth].
const PROFILE = [
  [34, 18, 11],
  [18, 17.5, 11],
  [0, 19, 12],
  [-10, 19, 12],
  [-19, 18.5, 11]
]

export function torsoSection(y: number): Section {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [y0, w0, d0] = PROFILE[i]
    const [y1, w1, d1] = PROFILE[i + 1]
    if (y >= y1) {
      const t = Math.max(0, Math.min(1, (y0 - y) / (y0 - y1)))
      const s = t * t * (3 - 2 * t)
      return {halfWidth: w0 + (w1 - w0) * s, depth: d0 + (d1 - d0) * s}
    }
  }
  const last = PROFILE[PROFILE.length - 1]
  return {halfWidth: last[1], depth: last[2]}
}

function signedPow(value: number): number {
  return Math.sign(value) * Math.pow(Math.abs(value), EXPONENT)
}

/** Point on the torso. Angle 0 faces the user, positive goes to the user's right. */
export function torsoPoint(angle: number, y: number): vec3 {
  const s = torsoSection(y)
  return new vec3(s.halfWidth * signedPow(Math.sin(angle)), y, BODY_CENTER_Z + s.depth * signedPow(Math.cos(angle)))
}

export function thighPoint(side: Side, angle: number, y: number): vec3 {
  const x = side === "left" ? -THIGH_X : THIGH_X
  return new vec3(x + THIGH_RADIUS * Math.sin(angle), y, BODY_CENTER_Z + THIGH_RADIUS * Math.cos(angle))
}

/** Belly point at arc length u from the center line, so spacing is true along the skin. */
function bellyPoint(u: number, y: number): SkinPoint {
  const steps = 240
  const target = Math.abs(u)
  const sign = u < 0 ? -1 : 1
  let previous = torsoPoint(0, y)
  let travelled = 0
  let tangent = new vec3(1, 0, 0)
  for (let i = 1; i <= steps && target > 0; i++) {
    const point = torsoPoint((i / steps) * (Math.PI / 2), y)
    const length = point.distance(previous)
    tangent = point.sub(previous).normalize()
    if (travelled + length >= target) {
      previous = previous.add(tangent.uniformScale(target - travelled))
      break
    }
    travelled += length
    previous = point
  }
  return {
    position: new vec3(previous.x * sign, y, previous.z),
    normal: new vec3(-tangent.z * sign, 0, tangent.x)
  }
}

export function skinPoint(region: Region, side: Side, u: number, v: number): SkinPoint {
  if (region === "belly") return bellyPoint(u, v)
  const angle = u / THIGH_RADIUS
  return {
    position: thighPoint(side, angle, THIGH_GRID_Y + v),
    normal: new vec3(Math.sin(angle), 0, Math.cos(angle))
  }
}
