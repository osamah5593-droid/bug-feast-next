# Bug Feast

An English, portrait puzzle game for Android and iPhone. Match the colours along the edges of a pixel illustration, send out beetles, and keep an open slot for the next colour.

**[Mobile builds](https://github.com/osamah5593-droid/bug-feast-next/releases) · [Build history](https://github.com/osamah5593-droid/bug-feast-next/actions/workflows/mobile.yml)**

## Try in Safari

**[Play Bug Feast](https://osamah5593-droid.github.io/bug-feast-next/)** in portrait mode. Tap PLAY, then the highlighted sky-blue box. The web edition uses the same game and levels as the mobile apps. It stores progress in the current browser separately from the installed apps. Allow the engine to download on first launch.

Open [Try new stages](https://osamah5593-droid.github.io/bug-feast-next/next/?try=all) to try eight practice puzzles. Practice keeps story progress and inventory intact. Both editions use the same level data, guides and flight timing. Browsers without WebGL 2 open the [Canvas edition](https://osamah5593-droid.github.io/bug-feast-next/next/), which has a separate local save. The old classic URL redirects there too. For a local Canvas build, copy mobile/levels.json, mobile/guide.json and mobile/family.json to a temporary copy of web/ and serve it over HTTP. Run node tests/levels.js followed by node web/check.cjs to replay all levels at both speeds.

## Family preview

Use **Play** to continue, **Map** to browse stages, and **Try new stages** for eight instant practice puzzles. In **Map → Challenges → 3-puzzle sprint**, finish the first three puzzles in any time for one star, in 90 seconds for two, or in 60 seconds for three. Your best time stays on this device. The first finish each day pays 30 coins. The optional double-speed switch also doubles the sprint clock. Practice and challenges leave the story level unchanged.

- Collect one daily gift and one free wheel spin. Seven consecutive gifts culminate in 150 coins. The cap unlocks after three different story clears and Lilac after two gifts. A three-key chest always awards 90 coins and a magnet. Spins and keys cannot be bought.
- **Settings → Grown-ups** opens a local test catalog. Solve a fresh, one-use arithmetic challenge for each purchase, including purchases with coins. It expires after a minute or when backgrounded. No card, identity or real payment is involved. This is a basic reading and arithmetic barrier, not identity verification.
- World passes let you start a world early. You can still earn access to all 100 stages for free. Each world contains 20 puzzles. A preview VIP pass lasts 30 days, adds Nova, grants another 50 coins with each daily gift and removes breaks. It never renews.
- Ad demos are off by default. A parent can enable a four-second local cartoon with optional double coins or an extra slot. Skipping earns nothing. Every fourth story win can show a closable break when continuing. No Ads and VIP suppress breaks while keeping optional clips. There is no ad network in the published game.
- Classroom mode opens all 100 stages for practice, disables spending and ad demos, and blocks outward sharing. Switching it off requires entering the grown-up area again. No school contract or commercial license is issued by this control.

Test purchases change the current local save. Use a separate browser profile to isolate experiments. See the [native integrations](integrations/README.md) for the limits of the preview.

## Play on a phone

- Android test builds are development-signed APKs. The preview signing key is temporary. A later preview may need a fresh installation, so save progress first.
- BugFeast-Xcode.zip contains the iPhone project. When macOS compilation succeeds, BugFeast-iOS.zip also includes the unsigned IPA. Open the project on a Mac, select your own signing team and a unique bundle identifier, then run on a connected iPhone. The unsigned package cannot install directly. No Apple credentials or signing keys are included.
- Both systems run the same Godot game locally. No browser, WebView or server is needed for ordinary play.

## The game

All 100 original pixel pictures are here. The first three stages teach colour matching, sleeping boxes and tray management. The original launch cadence, per-beetle flight speeds, returns to the nest, short freeze on completion and optional manual 2x control are preserved. A full tray never speeds up automatically. New rules and box arrangements can change how long a stage takes.

| Stages | World | New rules |
|---|---|---|
| 1–20 | Dewdrop Grove | Exposed colours and limited slots |
| 21–40 | Sunlit Dunes | Mystery boxes and buried keys |
| 41–60 | Candy Valley | Linked boxes and two-colour boxes |
| 61–80 | Coral Cove | Ice and double-hit armour |
| 81–100 | Starfall Sky | Combinations of earlier mechanics |

Each colour is divided into boxes of at most 30. The four queues differ in length by at most one playable box. Split colours appear in multiple columns and each stage opens with more than one colour. Linked boxes count as two tray slots. Both halves of a two-colour box together fit the same cap. The flight speed and the original launch interval per colour are preserved. More taps are needed to finish a picture.

Every tenth stage has a honey hive, an extra slot to earn, and a first-clear bonus. Collect keys with three-star clears and spend three keys on a chest. The magnet and royal helper cap a run at two stars. An emergency slot or automatic shield caps it at one. Jade unlocks after five consecutive story wins, Aurora after 25 three-star stages.

The album, coin shop, daily gifts, daily puzzle, daily and weekly quests, win streak, friend codes and seven-round weekly cup work offline. A friend can enter the numeric part of a code such as BF-042 in Challenges. Challenges do not unlock story stages. Challenges and spins reset at midnight UTC, with a new cup each Monday. The lightweight browser edition uses the device calendar for daily gifts.

## Build and test

Open `mobile/project.godot` with Godot 4.5.1 or a compatible newer editor. The project includes Android and iOS export presets. The placeholder team ID only allows unsigned project generation in CI. Set your own ID for a device build. The build script uses the official Godot templates, Android SDK with Java 17, or Xcode on macOS.

Use Node.js 24 and a Godot executable named `godot` to run the test suite from the repository root.

```sh
npm test
godot --headless --path mobile --script ../qa/family_regression.gd
```

The family check simulates all seven VIP gifts, save reload, the daily spin limit, early world access, the extra slot, the fourth-win break and the guaranteed chest. It uses a temporary profile.

The tests compare every picture with the upstream source, solve the adjusted queues, replay each solution in the actual game engine at both speeds, verify navigation and exercise cloud save conflicts and tournament verification. Use `npm run balance` only to regenerate the levels and the guided moves. The game build includes files from `mobile/` only.

## Optional online features

Run `npm start` for the Node.js/SQLite API. Set HOST, PORT and DB_FILE as needed, with a persistent disk and HTTPS reverse proxy. In Settings → Cloud saves, enter the HTTPS root of your own trusted deployment. No default server is configured. Different servers use separate recovery codes. Keep your code private and back up before changing servers. Anyone with the code can read or replace the backup. Cloud restores replace the device save only after confirmation.

Weekly scores are submitted manually under a generated player alias. The server checks each submitted route and counts each solved cup stage once per player per week. This is a casual leaderboard. It does not verify that a human played each round.

## Source

The original [bug-feast snapshot](https://github.com/osamah5593-droid/bug-feast/tree/1d86ed37000cee911799c17c5c167add66241705) is retained in `upstream/` for reference and level generation, including its web game, original Swift sources, icons and artwork tools. The playable mobile implementation is in `mobile/`. The older web edition of this repository remains in Git history.
