/** Where every card of the hand lies. Shared by the pictures and the 3D cards. */
export const FOV = 27
/** Height of the hand in world units; a card is 2 by 2.86. */
export const VIEW_HEIGHT = 4.02
/** Distance between the eye and the cards, in the same units. */
export const EYE = VIEW_HEIGHT / 2 / Math.tan((FOV * Math.PI) / 360)

export interface Fan {
  spacing: number
  /** Too narrow for all cards: the picked one sits in the middle. */
  compact: boolean
}

export interface Place {
  x: number
  y: number
  z: number
  turn: number
  tilt: number
}

export function fanFor(aspect: number, count: number): Fan {
  const spacing = Math.min((VIEW_HEIGHT * aspect - 3.2) / (count - 1), 1.72)
  return spacing < 0.82 ? { spacing: 1.62, compact: true } : { spacing, compact: false }
}

export function placeFor(index: number, active: number, count: number, { spacing, compact }: Fan, scroll = 0): Place {
  const offset = index - (compact ? active : (count - 1) / 2)
  const away = index - active
  const picked = away === 0
  const spread = picked ? 0 : Math.sign(away) * (compact ? 0.26 : 0.34) * Math.exp(-Math.abs(away) * 0.35)
  return {
    x: (offset * spacing + spread) * (1 + scroll * 0.25),
    y: -0.1 - offset * offset * (compact ? 0.05 : 0.038) + (picked ? 0.14 : 0),
    z: picked ? 0.45 : -Math.abs(away) * 0.12,
    turn: picked ? 0 : -Math.sign(away) * 0.13,
    tilt: picked ? 0 : -offset * 0.05,
  }
}
