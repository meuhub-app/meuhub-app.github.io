import { useStoredList } from './preference.ts'

export const WEEK_START = 'week-start'

/** 0 = domingo, 1 = segunda. */
export function useWeekStart(): 0 | 1 {
  return useStoredList(WEEK_START)[0] === '1' ? 1 : 0
}
