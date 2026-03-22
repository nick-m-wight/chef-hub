import type { Item } from './items'

// Returns true if the viewer meets the unlock conditions for an item.
export function canUnlock(item: Item, viewerLevel: number, questStreak: number): boolean {
  if (item.unlock_xp_level !== null && viewerLevel >= item.unlock_xp_level) return true
  if (item.unlock_quest_streak !== null && questStreak >= item.unlock_quest_streak) return true
  return false
}

// Level formula (shared with progress route)
export function xpToLevel(xp: number): number {
  return Math.min(60, Math.floor(Math.sqrt(xp / 100)) + 1)
}
