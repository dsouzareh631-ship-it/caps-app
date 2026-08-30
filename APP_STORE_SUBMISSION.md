# App Store Submission — Caps Tracker

Everything needed to fill out App Store Connect for app `6771212809`.
Copy is written to Apple's field limits.

---

## 1. Build

Build 6 (uploaded 27 May 2026) is stale — it predates the Firestore rules change and
will break on signup once the new rules are live. Ship a fresh build:

```bash
eas build --profile production --platform ios
eas submit --profile production --platform ios
```

**Deploy the rules and the new build together.** Deploying rules alone breaks the
current TestFlight build, which still reads `users` unauthenticated:

```bash
npx firebase-tools deploy --only firestore:rules --project capsapp-bdaaa
```

---

## 2. App Review Information

**Demo account** — required, or the review is rejected under Guideline 2.1 for an
unusable sign-in wall.

| Field | Value |
|---|---|
| Username | `appreview@capstracker.app` |
| Password | the value of `DEMO_PASSWORD` used when seeding |

Re-seed or reset with:

```bash
DEMO_PASSWORD='...' node scripts/seed-demo-account.mjs
```

The account is pre-populated with 3 verified games, a group ("Demo League", code
`DEMO01`), two other members, and **one pending game awaiting verification**.

### Notes for the reviewer

> Caps Tracker is a score-keeping app for caps, a backyard/tailgate game where players
> throw bottle caps at a target. The app records throwing accuracy — caps made, bounces,
> rebuttals, floaters — and ranks players on a leaderboard. It does not track, encourage,
> or require alcohol consumption, and no drinking is logged anywhere in the app.
>
> The demo account is already signed up and in a group, so you can see populated
> leaderboards and stats immediately.
>
> To see the core verification flow: open the Verifications screen from the home screen.
> One game logged by another player ("Danny Ortiz") is waiting for approval. Approving it
> marks the game verified and updates Danny's stats. This step needs two accounts by
> design — a player cannot verify a game they logged themselves — which is why the demo
> account has a request pre-staged.
>
> Account deletion is available in-app: Profile tab, then Delete Account.

---

## 3. Age rating

Answer the questionnaire with **Alcohol, Tobacco, or Drug Use or References:
Infrequent/Mild**, which yields a **17+** rating.

The app is a scorekeeper for a game commonly played socially, and a beer mug appears in
the home screen artwork. Declaring this honestly is deliberate — under-declaring risks
removal after approval, which is far worse than the higher rating.

---

## 4. Listing copy

**Name** (30 max, 12 used): `Caps Tracker`

**Subtitle** (30 max, 24 used): `Settle the caps argument`

**Promotional text** (170 max, 134 used):

```
Log every cap, verify every game, and let the leaderboard decide who is actually the best. No more arguing about who won last weekend.
```

**Keywords** (100 max, 86 used — comma-separated, no spaces):

```
caps,bottle cap,drinking game,leaderboard,stats,tracker,friends,tailgate,score,rankings
```

**Description** (4000 max, ~1500 used):

```
Caps Tracker settles the argument.

Everyone remembers the shot they made. Nobody remembers the ten they missed. Caps Tracker keeps the real record — every cap, every bounce, every rebuttal — so the leaderboard can do the arguing for you.

VERIFIED SCORES, NOT CLAIMS
Log a game and tag who you played with. They get a notification and confirm it actually happened. Nothing counts toward your stats until someone who was there signs off, so the leaderboard stays honest.

TRACK WHAT ACTUALLY MATTERS
Caps made, bounces, rebuttals, floaters, and game winners — all recorded separately, so a lucky bounce never gets confused with a clean shot.

GROUPS
Create a group, share the six-character code, and everyone who joins gets their own private leaderboard. Your house, your league, your rankings.

LEADERBOARDS
See where you stand all-time, or filter by week, month, or year to prove you have been carrying lately.

ACHIEVEMENTS
Eight titles are up for grabs, and they update as you play. Mr. Rebuttal. Bounce Merchant. Hot Streak. Sharp Shooter. Ironman. Someone has to be the Burger.

HEAD TO HEAD
Open anyone's profile to see your record against them. No interpretation required.

Caps Tracker records throwing accuracy in a game of skill. It does not track or encourage drinking.
```

**Category:** Primary `Sports`, Secondary `Entertainment`

**Copyright:** `2026 Rehan D'Souza`

**Support URL:** `https://dsouzareh631-ship-it.github.io/caps-app/support.html`

**Privacy Policy URL:** `https://dsouzareh631-ship-it.github.io/caps-app/privacy.html`

**Version:** 1.0.0 — **What's New:** `Initial release.`

---

## 5. App Privacy questionnaire

Declare **Yes, we collect data**, all linked to identity, none used for tracking:

| Category | Type | Purpose |
|---|---|---|
| Contact Info | Email Address | App Functionality |
| Contact Info | Name | App Functionality |
| User Content | Photos | App Functionality |
| User Content | Other User Content (game records) | App Functionality |
| Identifiers | User ID | App Functionality |

Answer **No** to tracking, advertising, and analytics. Firebase Analytics is not
initialized — `measurementId` sits unused in the config, and `getAnalytics` is never
imported.

The push notification token is a device identifier held only to deliver notifications;
it is disclosed in the privacy policy.

---

## 6. Screenshots — still to do

Required: **6.9" iPhone** (1290 × 2796 or 1320 × 2868), 3–10 images. No iPad set is
needed, since `supportsTablet` is false.

Capturing these needs a physical device or a full Xcode install — this machine has only
the Command Line Tools, with no simulators and no CocoaPods.

Suggested five, all reachable on the demo account:

1. Home — greeting, stats, recent games
2. Leaderboard — group rankings
3. Log Game — score entry
4. Verifications — the pending request
5. Profile — achievements and head-to-head

---

## 7. Final checklist

- [ ] Deploy Firestore rules
- [ ] Build 7 and submit
- [ ] Screenshots uploaded
- [ ] Demo credentials entered in App Review Information
- [ ] Reviewer notes pasted
- [ ] Age rating set to 17+
- [ ] Privacy questionnaire completed
- [ ] Support + privacy URLs entered
- [ ] Listing copy entered
- [ ] **Submit for Review** — the step missed in May
