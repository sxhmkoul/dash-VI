import type { LoveCategory } from './types'

export interface LoveAction {
  id: string
  label: string
  category: LoveCategory
  points: number
}

export const LOVE_GROUPS: { category: LoveCategory; title: string; hint: string }[] = [
  { category: 'small', title: 'Small things', hint: 'Keeps the daily check-in alive' },
  { category: 'talk', title: 'Talking', hint: 'Also counts as a check-in' },
  { category: 'date', title: 'Dates', hint: 'Resets the date window' },
  { category: 'appreciate', title: 'She’ll appreciate this', hint: 'Resets the surprise window' },
  { category: 'together', title: 'Doing life together', hint: 'Shared plans and projects' },
  { category: 'slip', title: 'Be honest', hint: 'Slips cost points. Log them anyway.' },
]

export const LOVE_ACTIONS: LoveAction[] = [
  { id: 'ask-day', label: 'Asked about her day, and listened', category: 'small', points: 2 },
  { id: 'hug', label: 'Proper hug before leaving', category: 'small', points: 1 },
  { id: 'bed', label: 'Went to bed at the same time', category: 'small', points: 2 },
  { id: 'phone-free', label: 'Phone-free dinner', category: 'small', points: 3 },
  { id: 'tea', label: 'Made her tea or coffee', category: 'small', points: 2 },

  { id: 'reply', label: 'Replied to her within minutes', category: 'talk', points: 1 },
  { id: 'call', label: 'Called her during the day', category: 'talk', points: 2 },
  { id: 'thinking', label: 'Sent a “thinking of you”', category: 'talk', points: 2 },
  { id: 'deep-talk', label: 'Long talk, no screens', category: 'talk', points: 4 },

  { id: 'dinner', label: 'Dinner out', category: 'date', points: 8 },
  { id: 'walk', label: 'Evening walk together', category: 'date', points: 5 },
  { id: 'movie', label: 'Movie night, phones away', category: 'date', points: 5 },
  { id: 'new-thing', label: 'Tried something new together', category: 'date', points: 10 },

  { id: 'flowers', label: 'Brought flowers', category: 'appreciate', points: 5 },
  { id: 'chore', label: 'Did a chore she hates', category: 'appreciate', points: 4 },
  { id: 'groceries', label: 'Picked up the groceries', category: 'appreciate', points: 3 },
  { id: 'dress-up', label: 'Got a haircut, dressed up for her', category: 'appreciate', points: 3 },
  { id: 'gift', label: 'A small gift, no reason', category: 'appreciate', points: 6 },

  { id: 'trip', label: 'Planned a trip together', category: 'together', points: 6 },
  { id: 'money', label: 'Sorted finances together', category: 'together', points: 4 },
  { id: 'home', label: 'Home project together', category: 'together', points: 5 },

  { id: 'ignored', label: 'Left her message on read for hours', category: 'slip', points: -3 },
  { id: 'snapped', label: 'Snapped at her', category: 'slip', points: -5 },
  { id: 'forgot', label: 'Forgot something she asked for', category: 'slip', points: -6 },
  { id: 'cancelled', label: 'Cancelled plans on her', category: 'slip', points: -8 },
]

export interface MissionTemplate {
  id: string
  title: string
  bonus: number
  tasks: { label: string; points: number; critical?: boolean; cost?: number }[]
}

/** Modelled on GTA VI's “Coming Home” prep: optional errands, one thing you must not forget. */
export const MISSION_TEMPLATES: MissionTemplate[] = [
  {
    id: 'home-from-trip',
    title: 'She’s coming home',
    bonus: 10,
    tasks: [
      { label: 'Groceries in the fridge', points: 3 },
      { label: 'Flowers on the table', points: 5 },
      { label: 'House clean, bed made', points: 4 },
      { label: 'Get a haircut', points: 3 },
      { label: 'Pick her up yourself', points: 5, critical: true },
    ],
  },
  {
    id: 'anniversary',
    title: 'Anniversary',
    bonus: 15,
    tasks: [
      { label: 'Book the restaurant', points: 6, critical: true },
      { label: 'Buy the gift', points: 8, critical: true },
      { label: 'Write her a card, by hand', points: 5 },
      { label: 'Flowers delivered at work', points: 5 },
      { label: 'Clear the whole evening', points: 4 },
    ],
  },
  {
    id: 'birthday',
    title: 'Her birthday',
    bonus: 15,
    tasks: [
      { label: 'The gift she hinted at', points: 8, critical: true },
      { label: 'Cake ordered', points: 4 },
      { label: 'Plan the day around her', points: 6 },
      { label: 'Message her family', points: 3 },
    ],
  },
  {
    id: 'rough-week',
    title: 'She’s having a rough week',
    bonus: 8,
    tasks: [
      { label: 'Take every chore off her plate', points: 5 },
      { label: 'Her favourite takeaway', points: 3 },
      { label: 'Ask, then actually listen', points: 4, critical: true },
      { label: 'Plan something for the weekend', points: 5 },
    ],
  },
]
