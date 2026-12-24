# Side by Side

An Android app that gives a parent small things to say and do with a young child: three short activities a week on one skill, and a story prompt each night. It coaches the grown-up. It isn't something to hand to a child. The look and several features come from Cap and Gown, by the same author.

- 132 activities across 12 skills, each with five steps, covering all seven EYFS areas
- One record behind every tab: tick an activity anywhere and Plan, Progress and the nursery page have it. Nursery targets and what you own both steer the plan
- One next step on Home, a week plan that re-plans itself, and an energy check-in for tired days
- Alarms that ring like an alarm clock for daytime activities, reminders that come back until you tap "We did it", and a home-screen widget
- A two-minute lesson for each skill, short quizzes for the grown-up, and word cards that come back just before they'd be forgotten
- A free library of 30 pages, films and podcasts that opens inside the app, with Listen to read any page aloud
- Ask tutor: your own claude.ai account in its own window, with prompts that say "my child"
- Speak, to write notes by voice
- 14 short games to play together, which close at mealtimes and in the hour before bed
- A learning room: 230 real things for a playroom at home in 17 corners, which activities each one is for, guide prices, safety notes, and 54 UK places to borrow, find second-hand, bid or buy
- Every activity lists what to have ready, how much, what helps to show it, and what to use if you haven't got it
- Your home language beside the English words, in writing, photos and your own voice
- A page for the nursery key worker, laid out by EYFS area, with a home support record
- Several children, each with their own plan

## Privacy

There's no advert, no tracking and no account of its own. What you write stays on the phone unless you share a page, save a backup, or send something to the tutor yourself.

The app does use the internet, for four things: library pages and films, the tutor, spoken words if your phone's own voice typing needs it, and updates. The page that holds your notes is kept apart from all of them. Its network is switched off (`Main.onCreate`), and every address except the app's own files is refused (`Main.serve`). `tools/device_test.py` checks this on a phone.

**Never commit a child's starter file or a backup to this repository.** It's public.

## Install

Open [the newest app file](https://github.com/oogiemudia/Early_years_Education/raw/main/download/side-by-side.apk) on an Android phone (version 8 or later) and allow the install when asked. In the app, tap Allow under "Let the app update itself". That's the last time you need to do it by hand.

## Build

Open the folder in Android Studio, or run:

    ./gradlew testDebugUnitTest assembleDebug

A phone only accepts an update signed with the same key as the app already on it. To build one, set `SBS_KEYSTORE` (the path to the key file) and `SBS_PASSWORD`, then run `./gradlew assembleRelease`. For GitHub to do it, add the secrets `SBS_KEYSTORE_BASE64` and `SBS_PASSWORD`. Raise `versionCode` in `app/build.gradle` each time.

`tools/device_test.py` drives a debug build on a phone or emulator from start to finish. `tools/page_test.py` tries every screen in a browser, `tools/links.py` opens every library link, and `tools/live_test.py` tries a real update.

## Updates without a new install

Phones look at `www/page.json` on the `main` branch every three hours at most. When its page number is higher than theirs, they fetch the files that changed, check each one against its SHA-256 fingerprint, and use them the next time the app opens. If the new pages don't draw after two tries, the old ones come back.

So after changing anything under `app/src/main/assets/www`, run `python3 tools/page.py` and commit `page.json` with it. Anything pushed to `main` reaches every phone, so protect the GitHub account with two-step sign-in. 

Changes to the Java, the manifest or the version need a whole new app file, and phones put that in by themselves too (`SelfUpdate.java`):

1. Raise `versionCode` and `versionName` in `app/build.gradle`, and build a release signed with the same key.
2. Run `python3 tools/app.py path/to/signed.apk`, which fills `download/`, and push to `main`.

On Android 12 and newer the app then replaces itself, on wifi, when nobody is using it and no reminder is close. On Android 8 to 11 it asks for one tap. Android refuses a file signed with any other key. `tools/selfupdate_test.py` tries the whole thing on a phone.

Google is bringing in developer checks for apps installed from outside a store, starting to spread worldwide in January 2027. See [Android developer verification](https://developer.android.com/developer-verification/guides/faq).

## Where things are

| Path | What it holds |
|---|---|
| `app/src/main/assets/www/js/content.js` | The skills, steps, activities and hints. Start here to change the words |
| `app/src/main/assets/www/js/words.js` | Photo words, nursery themes, stories and letter shapes |
| `app/src/main/assets/www/js/engine.js` | Chooses the plan, moves steps up and down |
| `app/src/main/assets/www/js/lessons.js` | Lessons, the library and the research page |
| `app/src/main/assets/www/js/kit.js` | The learning room: every item, price, shop, skill box and safety rule |
| `app/src/main/assets/www/js/need.js` | What each of the 132 activities needs from that list, and what to use instead |
| `app/src/main/assets/www/js/link.js` | What joins the tabs: nursery targets to skills, what you own to the plan, and games, cards and boxes to progress |
| `app/src/main/assets/www/js/ui.js`, `games.js`, `print.js` | Screens, games and A4 pages |
| `app/src/main/java/app/sidebyside` | Alarms, reminders, widget, voice, photos, printing, the tutor, reader and video windows, and updates |

## What it's based on

The app has a page listing the research behind each choice and how strong it is (More, then "What it's based on"). No study has tested this app itself. It's not an assessment and not medical advice.

Photographs, font and code by others are listed in [CREDITS.md](CREDITS.md).
