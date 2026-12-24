# Side by Side

An Android app that gives a parent small things to say and do with a young child: three short activities a week on one skill, and a story prompt each night. It coaches the grown-up. It isn't something to hand to a child.

- 132 activities across 12 skills, each with five steps, covering all seven EYFS areas
- Reminders that come back until you tap "We did it", and a home-screen widget
- 14 short games to play together, which close at mealtimes and in the hour before bed
- Your home language beside the English words, in writing, photos and your own voice
- A page for the nursery key worker, laid out by EYFS area, with a home support record
- Several children, each with their own plan

## Privacy

The app has no internet permission, so it can't send anything anywhere. There's no account, no advert and no tracking. Everything stays on the phone unless you share a page or save a backup yourself.

**Never commit a child's starter file or a backup to this repository.** It's public.

## Install

Open the APK on an Android phone (version 7 or later) and allow the install when asked.

## Build

Open the folder in Android Studio, or run:

    ./gradlew testDebugUnitTest assembleDebug

A phone only accepts an update signed with the same key as the app already on it. To build one, set `SBS_KEYSTORE` (the path to the key file) and `SBS_PASSWORD`, then run `./gradlew assembleRelease`. For GitHub to do it, add the secrets `SBS_KEYSTORE_BASE64` and `SBS_PASSWORD`. Raise `versionCode` in `app/build.gradle` each time.

`tools/device_test.py` drives a debug build on a phone or emulator from start to finish.

## Where things are

| Path | What it holds |
|---|---|
| `app/src/main/assets/www/js/content.js` | The skills, steps, activities and hints. Start here to change the words |
| `app/src/main/assets/www/js/words.js` | Photo words, nursery themes, stories and letter shapes |
| `app/src/main/assets/www/js/engine.js` | Chooses the plan, moves steps up and down |
| `app/src/main/assets/www/js/ui.js`, `games.js`, `print.js` | Screens, games and A4 pages |
| `app/src/main/java/app/sidebyside` | Reminders, widget, voice, photos and printing |

## What it's based on

The app has a page listing the research behind each choice and how strong it is (Settings, then "What this is based on"). No study has tested this app itself. It's not an assessment and not medical advice.

Photographs, font and code by others are listed in [CREDITS.md](CREDITS.md).
