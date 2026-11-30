# dash-VI — Brainstorm: How GTA VI's relationship + fitness systems work, and how they map to a real-life app

Date: 2026-11-30
Status: Research / brainstorm (no tech decisions yet)

## 1. What we're building (one line)

A personal iOS dashboard, styled after the Vice City phone UI from GTA VI, that keeps me showing up for my wife (Isha) and for my own health. It does this by turning both into the same feedback loops the game uses: tiers, windows, decay, and the "she'll appreciate this" nudges.

---

## 2. Research: how it actually works in GTA VI

> **Source caveat:** GTA VI shipped on 19 Nov 2026. Rockstar has published no official docs on these systems, so almost everything below comes from guide sites written in the first ~10 days. Where they disagree, I say so. Confidence: **H** = most sources agree, **M** = several sources, some conflict, **L** = only one or two sources.

### 2.1 The relationship system (Jason ↔ Lucia)

**Where it lives (H)**
- There's no standalone phone app for it. It appears in two places:
  1. **Partner Menu**: hold **D-pad Right**. Jason's and Lucia's portraits sit side by side with a **heart icon between them**, and the heart shows the current tier. This menu is also where you switch characters and give orders (drive, stop, split up).
  2. **Pause menu → "Jason & Lucia" tab**: shows the tier by name.
- **Live feedback (H):** when the relationship goes up, a **chime** plays and a **heart pops on the right side of the screen**. This small reward is the core of the whole loop.

**The four tiers (M; names vary by source)**

| Tier | Name (English guides) | Heart icon |
|---|---|---|
| 1/4 | Running on Empty | broken heart, purple |
| 2/4 | Not So Hot *(some guides/locales: "Partners in Crime")* | cracked heart |
| 3/4 | Crazy in Love | whole pink heart |
| 4/4 | Hot Together | pink heart **wrapped in flames** |

- The game shows a **tier**, not a number or a filling bar (M). Under the hood there's clearly an accumulating score, because small actions add up to tier changes.
- **There's no breakup (H).** The worst outcome is dropping to tier 1, and effort brings it back. Lucia never leaves and never cheats in the story.
- The top tier unlocks extra/intimate scenes (L). Otherwise the tier doesn't block story progress (M).

**What raises it (H/M)**
- **Small, everyday affection:** holding hands, sitting on the couch together, going to bed at the same time, greeting each other.
- **Dates:** go home with both characters and choose *Go Out*, or arrange a meet-up from the Partner Menu. Reported dates include dancing at a club, getting haircuts together, clothes shopping, mini-golf, scuba diving, parachuting, pool, basketball, the gym, kayaking, a beach walk, and a long drive.
- **Communication:** answering her texts and calls.
- **Doing things together:** robberies, "Illegal Operations" and other heists. *(Our app version: shared projects and errands.)*
- **Balance:** both characters have to contribute, so playing only one of them for too long hurts.

**What lowers it (H on causes, L on timing)**
- **Ignoring texts and calls**, especially leaving her unanswered for days.
- **Long separation**: long stretches apart, or playing only one character.
- **Turning down hangouts or standing her up**, or walking out halfway through an outing.
- **Forgetting something specific she was counting on** (see Coming Home → clothes).
- **Decay comes from patterns, not single slips (M):** guides say the trouble starts once neglect becomes a pattern. **No source gives exact decay numbers.** We'll have to design our own.

### 2.2 The "Coming Home" prep: the scene you remembered

This is the Chapter 1 stretch before Lucia's release from Hamlet Correctional. After her second call, Jason gets a waiting window with **optional errands**, each tagged in the UI as something **Lucia will appreciate** (M: the exact wording is quoted in guides):

| Errand | Notes |
|---|---|
| Pick up & drop off **groceries** | just has to reach the house |
| Buy **flowers** | delivered automatically |
| Buy a **necklace** | **$475**, **permanently missable** once *Coming Home* starts |
| Get a **haircut** ("get the chop") | |
| Collect **Lucia's clothes** from Andy | **forgetting it is penalized**: she calls it out and the relationship takes a small hit. Losing the bag (taking it into a shop, getting arrested) also counts. |

- Do **all five** and the relationship **starts at 3/4 hearts (Crazy in Love)** (M; PowerPyx/Beebom via search). One guide counts six tasks instead of five.
- **Design lessons from this scene:**
  1. **Prep before a big moment** sets the starting point. (Real life: before she gets home from a trip, before an anniversary, before a hard week.)
  2. Tasks are **opt-in**, and each one says plainly how it helps ("she'll appreciate this").
  3. Some tasks **expire** (the necklace). Missing the window means losing the chance.
  4. **Forgetting the one thing that matters to her** costs more than skipping a nice-to-have.

### 2.3 The phone & Fitness app (the "health app")

**The phone (M)**
- The phone is now **held in Jason's or Lucia's hand** in the world, instead of a flat 2D overlay like GTA V. Rockstar's UI team called going in-hand a big shift.
- Reported apps (the count varies between 12 and 15): WhatUp (messages), Contacts, BuckMe (banking), RydeMe (rides), WAiNK (car scanner), Scooter Bros, Snapmatic, Camera, Gallery, **Fitness**, News, Weather, Settings, and possibly Reminders (L) and Vice City Real Estate.
- The phone brand is the series' iFruit (L).

**The Fitness app (M)**
- **Three stats:** **Health** (driven by **Strength**), **Stamina** (driven by **Cardio**), and **Focus**.
- **Workout windows:** Strength and Cardio each get a **timed window**. A window opens after a rest period and then runs down. **Miss it and the stat regresses**, and missing repeatedly costs a level.
- **Focus doesn't decay.** It builds slowly over many sessions and has no window.
- **Status flags:** the app shows **Hungry** and **Tired**. Training while hungry or tired gives smaller gains. Eating first and being well-rested give bonuses.
- **Recovery:** a protein shake or bar shortens the wait before the next window, and sleep completes recovery.
- **Notifications:** guides mention one that tells you whether you still need rest (L). None mention a "window open" alert.

### 2.4 Visual language (what we know)

- Rockstar kept **Pricedown** (the classic GTA logo font) and modernized the HUD, with larger text and an optional minimal HUD (Creative Bloq / Yahoo Tech, quoting Rockstar's UI lead).
- **No official color palette or phone UI font has been published.** Every hex value online is a fan's interpretation. The overall look is a Vice City sunset: hot pink → orange gradients, deep teal/lagoon blues, violet, and cream text on deep navy.
- **Heart iconography:** purple broken → cracked → pink whole → pink-in-flames. This is the part we most want to keep.
- **To verify ourselves:** we need real screenshots (yours or press captures) of the Partner Menu, the Fitness app, and the toast. Search results describe them but give no pixel-level reference.

> **IP note:** For an app you only sideload onto your own phone, getting the *vibe* right is fine. We should still draw **our own** icons and wordmark and pick our own font close to Pricedown, rather than copying Rockstar's assets or logos 1:1. "As close as possible" should mean the *feel*: the palette, the heart tiers, the toast-and-chime moment, the in-hand phone framing.

---

## 3. The framework: mapping the game to real life

### 3.1 Relationship engine ("Isha meter")

The game hides a score and shows tiers. We do the same: a **0–100 score**, shown as **4 heart tiers**.

| Tier | Score | Icon | Meaning in real life |
|---|---|---|---|
| Running on Empty | 0–24 | broken purple heart | you've been absent; repair mode |
| Not So Hot | 25–49 | cracked heart | coasting; small things slipping |
| Crazy in Love | 50–79 | pink heart | consistently present |
| Hot Together | 80–100 | flaming pink heart | going above and beyond, sustained |

**Ways to earn points** (game mechanic → real action):

| Game | Real-life action | Suggested weight |
|---|---|---|
| Greet / hold hands / couch / bed same time | Daily micro check-in: "asked about her day", "hug", "went to bed together", "phone-free dinner" | small (+1–3) |
| Answer texts & calls | Replied quickly, called during the day, sent an unprompted "thinking of you" | small (+1–2) |
| Go Out (dates) | A planned date: dinner, walk, movie, a new activity | medium (+5–10) |
| "Lucia will appreciate this" prep | **"Isha will appreciate this"** errands: groceries, flowers, gift, haircut/look good, a chore she hates | medium (+3–8) |
| Necklace (missable, costs $) | **Expiring tasks** tied to dates: birthday, anniversary, her big day at work | large (+10–15); **missing one costs points** |
| Heists together | Shared projects: trip planning, finances, home projects | medium |
| Clothes-from-Andy penalty | **"Don't forget"** items: the one thing she explicitly asked for | missing = **−5 to −10** |

**How it goes down (decay), based on the game's "patterns, not slips" behavior**
- **Grace period:** no decay for the first ~24–36 h after a meaningful interaction.
- **Gentle decay** after that, **speeding up** the longer the gap lasts (for example −1/day, then −2/day after 3 days, then −4/day after a week).
- **Category windows**, borrowed from the Fitness app's design:
  - *Check-in window*: rolling 24 h
  - *Date window*: rolling 7–14 days
  - *Surprise/gift window*: rolling ~30 days
  - Missing a window gives a one-time penalty plus a notification.
- **Floor at 0, no "breakup" state.** Like the game, the app is never punishing past the point of usefulness. Running on Empty is a repair mode with easy suggested wins.
- **Hysteresis:** to avoid tier flicker, a tier only drops after the score stays below its threshold for about 24 h.

**Feedback moments**
- **Heart toast + chime + haptic** whenever points go up. This is the game's core dopamine hit.
- **Tier-change takeover screen** (up or down), styled like a mission-passed screen.
- **"Isha will appreciate this"** label on suggested tasks.

### 3.2 Health engine ("Fitness app" clone)

| Game | App |
|---|---|
| Strength → Health, with window | Strength-workout window (e.g. every 48–72 h). Miss it → stat regresses |
| Cardio → Stamina, with window | Steps / cardio window, daily or every 48 h |
| Focus (no decay, slow build) | Meditation / reading / deep-work streak that **never decays** |
| Hungry flag | Meal logging: "Hungry" when a meal is overdue. This is where **food** tracking goes |
| Tired flag | Sleep: "Tired" after short sleep. Could come from HealthKit |
| Protein shake shortens recovery | Log protein → small bonus / shorter cooldown |

### 3.3 Prep Missions (the "Coming Home" pattern as a feature)

A reusable **"mission"** template: a named event (her return from a trip, an anniversary, her birthday, a rough week) with:
- a deadline,
- a checklist of opt-in "Isha will appreciate this" tasks,
- one or more **critical** tasks where forgetting costs points (the clothes),
- a **starting-tier bonus** if everything gets done (the 3/4-hearts payoff).

### 3.4 The phone shell

- A home screen styled as the in-game phone, with app tiles: **Isha** (relationship), **Fitness**, **Food**, **Missions**, **Messages/Log**, **Settings**.
- A Partner-Menu-style header: **my portrait · heart tier · her portrait**.

---

## 4. Notification ideas (the "constant updates" you asked for)

- `Isha will appreciate this: pick up flowers on the way home 🌸`
- `It's been 2 days since a real check-in. Your heart's cracking.`
- `Date window closes in 3 days.`
- `Anniversary in 5 days. Necklace-tier gift unlocks now and is missable.`
- `Strength window closes in 6 h.`
- `You're Hungry. Log a meal.`
- `❤️‍🔥 Hot Together. Keep it up.`

---

## 5. Open questions (decisions to make before planning)

1. **Is Isha in the loop?** (Biggest decision.)
   - *Solo:* only I log things. Simple, private, but self-reported, so I'm grading my own homework.
   - *Two-sided:* Isha has a light companion view and can tap "appreciated ❤️", send requests ("don't forget X" → becomes a critical task), or nudge me. More honest and more fun, but it needs a backend, accounts, and her agreement.
2. **Manual vs automatic signals.** Should some things be detected (HealthKit for sleep/steps/workouts, Calendar for dates, Location for time apart), or is everything a tap?
3. **Push model.** Local scheduled notifications need no server and work offline. They cover windows, decay warnings, and missions. Remote push (APNs) is only needed if Isha sends things or a server computes decay.
4. **Scope of v1.** Relationship + Missions only? Or Relationship + Fitness + Food together?
5. **How harsh should decay be?** Gentle nudge, or real game-like stakes?
6. **Distribution.** A personal sideload with a free Apple ID **expires every 7 days**. A $99/yr Apple Developer account gives TestFlight/ad-hoc installs plus push notifications. This affects the push decision.

## 6. Sources (from web search; page fetches were blocked in this session)

- Relationship tiers/icons/partner menu: fextralife GTA 6 wiki — https://gta6.wiki.fextralife.com/Relationship_Guide_in_GTA_6 ; allthings.how — https://allthings.how/gta-6-relationship-levels-hot-together/ ; space4games — https://space4games.com/en/games-en/gta-6-relationship-jason-lucia-levels-guide/ ; beebom — https://beebom.com/gta-6-jason-and-lucia-relationship-explained/ ; leonidainteractive — https://leonidainteractive.com/wiki/guides/gta-6-sex-and-romance/
- What raises/lowers it: Forbes (Paul Tassi) — https://www.forbes.com/sites/paultassi/2026/11/20/how-to-increase-or-decrease-jason-and-lucias-relationship-status-in-gta-6/ ; PC Gamer — https://www.pcgamer.com/games/grand-theft-auto/gta-6-romance-jason-lucia/ ; VICE — https://www.vice.com/en/article/how-to-get-hot-together-in-gta-6/ ; PlayStationTrophies — https://www.playstationtrophies.org/game/grand-theft-auto-6/guide/how-to-improve-or-neglect-jason-and-lucias-relationship ; G2A — https://www.g2a.com/news/gta-6-news/gta-6-relationship-guide/
- Coming Home prep: gta6fg — https://gta6fg.com/missions/coming-home/ ; metaforge — https://metaforge.app/gta-6/gta-6-coming-home-walkthrough ; sandboxcodex — https://sandboxcodex.com/gta-6/lucia-homecoming-checklist ; howtovideogame — https://howtovideogame.com/gta-6-unlock-lucia/
- Fitness app: Push Square — https://www.pushsquare.com/guides/gta-6-workouts-explained-and-why-to-do-them ; G2A — https://www.g2a.com/news/gta-6-news/gta-6-fitness-guide/ ; space4games — https://space4games.com/en/games-en/gta-6-workout-training-strength-cardio-focus-guide/ ; altchar — https://www.altchar.com/guides/grand-theft-auto-6-how-to-maintain-fitness-alkF41H46bkd
- Phone apps: gtaboom — https://www.gtaboom.com/gta-6-phone-apps-fb38 ; games.gg — https://games.gg/grand-theft-auto-vi/guides/grand-theft-auto-6-phone-apps-every-app-and-what-they/
- UI/typography: Creative Bloq — https://www.creativebloq.com/news/how-gta-6s-interface-kept-the-classic-pricedown-font-but-still-managed-to-feel-modern ; Yahoo Tech — https://tech.yahoo.com/gaming/articles/why-rockstar-kept-pricedown-font-110000917.html
