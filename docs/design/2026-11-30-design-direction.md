# dash-VI — Design direction: "Last light over the lagoon"

## Subject, audience, job
- **Subject:** a personal "phone app" in the world of a Vice City sunset. It tracks how present I am with my wife (Isha), plus my body and my food.
- **Audience:** one person, me, checking it several times a day on an iPhone.
- **Primary job:** in under 3 seconds, tell me what's slipping and what I can do about it right now.

## The one bold thing
**The relationship tier is the sky.** The home screen is a horizon. The heart emblem is the setting sun on that horizon, and its reflection wobbles on the water below.
- *Hot Together*: a blazing orange-pink sunset with flames around the heart.
- *Crazy in Love*: a pink dusk.
- *Not So Hot*: a washed-out mauve evening with a cracked heart.
- *Running on Empty*: a cold violet night with a broken heart that has sunk below the horizon.

You read your relationship state from the color of the sky before you read a single word. Everything else stays quiet.

## Color (dark-only — it's always dusk on this phone)
| Token | Hex | Role |
|---|---|---|
| Dusk | `#1E1433` | base surface: violet-ink sky after sundown (deliberately not black) |
| Dusk raised | `#2A1D47` | sheets, pressed rows |
| Shell | `#F7E9DC` | primary text, warm like sun-bleached stucco |
| Flamingo | `#FF5FA2` | love / Isha |
| Ember | `#FF7A3D` | flames, urgency, "don't forget" |
| Sodium | `#FFC56E` | food / fuel (streetlight amber) |
| Seafoam | `#5FE0C8` | body / fitness |
| Bruise | `#7A4BB8` | decay, losses, broken heart |

Each domain owns exactly one hue, so color carries meaning rather than decoration. The pink→orange gradient appears **only** in the sky and the heart.

## Type
- **Bodoni Moda** (variable, italic for display): tier names, screen titles, the big numerals. It reads like the glamour serif on a Vice Beach hotel sign or a fashion-magazine cover. It's the luxury voice, used large and sparingly.
- **Familjen Grotesk** (variable): everything functional, such as rows, countdowns and buttons. It's a grotesk with a little irregularity, so it doesn't read as a stock UI sans.
- **Scale:** 13 / 15 / 17 / 22 / 34 / 56. Sentence case everywhere. No all-caps labels, no eyebrows, no monospace.

## Layout
```
Horizon (home)                 Isha (partner menu)
┌────────────────────────┐     ┌────────────────────────┐
│ Sun 30 Nov             │     │ Isha                   │
│      ░ sky ░           │     │  (A)  ♥  (I)           │
│         ♥  ← sun       │     │  Crazy in Love  63     │
│ ─────────────────────  │     │  ▁▂▃▅▆▅▆ 14 days       │
│    ~ reflection ~      │     │  Check-in   closes 7h  │
│ Crazy in Love          │     │  Date       3 days     │
│ with Isha              │     │  Appreciate 12 days    │
│ Heart  check-in in 7h  │     │  — log rows —          │
│ Body   strength 22h    │     │                        │
│ Fuel   hungry in 1h    │     │                        │
│ Isha will appreciate…  │     │                        │
│ ○ Bring flowers   +5   │     │                        │
├────────────────────────┤     ├────────────────────────┤
│ tabs                   │     │ tabs                   │
└────────────────────────┘     └────────────────────────┘
```
- Everything is left aligned on a 20px gutter. There are no card grids. Content sits on the "water" as rows, separated by space and tone instead of borders and shadows.
- Status rows are sorted by urgency, so the most pressing item comes first.
- Logging happens in bottom drawers, so your thumb never leaves the bottom third of the screen.

## Feedback moments (motion only where it answers an action)
- **Gaining points:** a heart slides in from the right edge with "+4" in Bodoni italic. It plays a two-note chime and a light haptic.
- **Losing points:** a bruise-purple cracked heart, a lower tone, and a heavier haptic.
- **Tier change:** a full-screen takeover with the new tier name set huge, like a mission-passed screen.
- **Ambient motion:** only the water shimmer and the flame flicker move on their own, and both stop under reduced motion.

## Review against generic defaults (what I changed)
1. **Synthwave cliché.** My first instinct was a retro striped sun over a neon grid floor. That's the generic "80s Miami" look and has nothing to do with the brief, so I replaced it with the heart *as* the sun, with a real reflection.
2. **Dashboard cliché.** The usual dashboard has three ring gauges in rounded cards. I replaced them with plain-language countdown rows ("hungry in 1h"), because the deadline is what matters, not a percentage.
3. **Generic dark mode.** A near-black background with one neon accent is the common default. I replaced it with a violet-ink dusk base and four hues, each tied to one domain.
4. **Number-first hero.** A big number with a small label would turn the relationship into a stat. The tier *name* leads instead, the way the game does it, and the score is secondary.
