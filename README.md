<div align="center">

# 🕌 Salaty Time

A complete Islamic desktop app: prayer times, the Holy Quran, athkar and more, in one light app

[![Version](https://img.shields.io/github/v/release/yassindaboussi/Salaty?label=version&color=yellow)](https://github.com/yassindaboussi/Salaty/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-informational)](#-download)

**English** · [العربية](README.ar.md) · [Français](README.fr.md)

</div>

---

## 📑 Contents

- [Overview](#-overview)
- [Download](#-download)
- [Screenshots](#-screenshots)
- [Features](#-features)
- [Tech stack](#️-tech-stack)
- [Project structure](#-project-structure)
- [Development](#-development)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌙 Overview

A desktop app that brings together what a Muslim needs every day: prayer times, a Quran reader, an audio archive of recitations, tadabbur and tafsir, hadiths, athkar, and other Islamic tools. It is available in Arabic, English and French, and most important features work without an internet connection.

---

## 📥 Download

| System | File | Notes |
| --- | --- | --- |
| Windows 10/11 | [Salaty-Time-Setup.exe](https://github.com/yassindaboussi/Salaty/releases/latest/download/Salaty-Time-Setup.exe) | 64-bit |
| macOS 13+ | [Salaty-Time-mac-universal.dmg](https://github.com/yassindaboussi/Salaty/releases/latest/download/Salaty-Time-mac-universal.dmg) | Apple silicon and Intel |
| Linux | [Salaty-Time-linux-amd64.deb](https://github.com/yassindaboussi/Salaty/releases/latest/download/Salaty-Time-linux-amd64.deb) | Ubuntu, Debian, Linux Mint. arm64 and AppImage builds for other distributions are on the [releases page](https://github.com/yassindaboussi/Salaty/releases/latest) |

- **Windows:** the installer is not digitally signed yet, so Windows may show "Windows protected your PC" (SmartScreen): click **More info**, then **Run anyway**.
- **macOS:** the app is not notarized by Apple: open it once, then in **System Settings → Privacy & Security** click **Open Anyway**.
- **Updates:** the app finds new versions by itself. On Windows and Linux it installs them; on macOS it opens the download page.
- **Verify your download:** every release includes `SHA256SUMS.txt`, and every file has a GitHub build attestation: `gh attestation verify <file> --repo yassindaboussi/Salaty`

---

## 📸 Screenshots

<div align="center">
<img src="docs/screenshots/en/index.webp" width="49%" alt="Prayer times" />
<img src="docs/screenshots/en/features.webp" width="49%" alt="All features" />
<br/>
<img src="docs/screenshots/en/quran.webp" width="49%" alt="Holy Quran with translation" />
<img src="docs/screenshots/en/hadith.webp" width="49%" alt="Hadith with its explanation" />
<br/>
<img src="docs/screenshots/en/albums.webp" width="49%" alt="Audio archive" />
<img src="docs/screenshots/en/asma.webp" width="49%" alt="The 99 Names of Allah" />
<br/>
<img src="docs/screenshots/en/athkar.webp" width="49%" alt="Athkar" />
<img src="docs/screenshots/en/prayer-tracker.webp" width="49%" alt="Prayer tracker" />
<br/>
<img src="docs/screenshots/en/ramadan.webp" width="49%" alt="Ramadan" />
<img src="docs/screenshots/en/fasting.webp" width="49%" alt="Sunnah fasting" />
<br/>
<img src="docs/screenshots/en/tasbih.webp" width="49%" alt="Tasbih" />
<img src="docs/screenshots/en/hijri-calendar.webp" width="49%" alt="Hijri calendar" />
<br/>
<img src="docs/screenshots/en/livestreams.webp" width="49%" alt="Live from Makkah and Madinah" />
<img src="docs/screenshots/en/settings.webp" width="49%" alt="Settings" />
</div>

---

## ✨ Features

### 🕌 Prayer times
- **City search**: type your city and pick the right one (state and county shown). The times use its exact coordinates
- Detects your location at start-up (can be turned off), keeps several saved locations, and **Travel mode** offers to switch when you travel
- Current prayer card: when the prayer time ends, the Duha time, and the times when no voluntary prayer is made
- Adhan when the prayer time comes in, set per prayer (full adhan, a short tone, notification only, or off), and an optional reminder a chosen number of minutes before
- Choose the adhan voice: four recordings (Makkah by default, Madinah, Aleppo, a short adhan), your own audio file, and a separate voice for Fajr
- **Voice reminders** in Arabic, English or French: "the prayer is near", and a hadith before and after the adhan
- Calculation method chosen automatically for your location, or picked from 23 methods (Muslim World League, Umm al-Qura, Karachi, ISNA…), and Asr by the standard or the Hanafi rule
- Jumu'ah shown in place of Dhuhr on Fridays
- Prayer times calculated on your device when the internet or the online service is not available, even on first use
- Extra times you can show: sunrise, sunset, midnight and the last third of the night
- 24-hour or 12-hour time format
- A small desktop widget with all five prayers and the time left until the next one, which can stay on top
- A monthly timetable with Hijri dates, which you can export as a PDF
- **Prayer tracker**: mark each prayer on time or late, see the week and the last 30 days, with an "excused day" option. Saved only on your computer

### 📖 Holy Quran
- A reader that shows the verses as continuous Mushaf text, not one card per verse, in the app's colours or on a cream **paper page**
- Browse by surah or by juz
- Three riwayat: Hafs, Qalun and Warsh (Qalun and Warsh text from the King Fahd Complex), all available offline
- 17 translations: Sahih International and Muhammad Asad in English, and 15 translations from QuranEnc.com (French, Spanish, German, Turkish, Indonesian, Urdu, Bengali, Persian, Portuguese, Dutch, Bosnian, Albanian, Hindi, Swahili, Chinese), all offline except Asad
- Short tafsir (Al-Mukhtasar by Tafsir Center for Quranic Studies, from QuranEnc.com) for every ayah in Arabic and French, offline: the book icon on an ayah or its menu
- Continue reading where you stopped, and bookmark any ayah
- Copy an ayah, alone or with its reference
- A complete copy of the Quran inside the app, used automatically when you are offline
- Search a word in all the verses, or find it inside a surah
- Listen while reading: pick a reciter, the recited ayah is followed on the page, Space to play or pause, and downloaded surahs play offline
- Ayah numbers drawn in each riwaya's own style
- Font size control (also by pinching the touchpad), Arabic or Western numerals, and full-screen mode

### 📚 Hadith
- Hadiths with their explanation, lessons and grade, by topic, from [HadeethEnc.com](https://hadeethenc.com) (text unchanged, version shown in the app): 2,328 in English, 1,790 in French and 3,582 in Arabic, all offline
- Search with or without Arabic diacritics, save hadiths, and come back to the last one you read

### 🎧 Audio archive
- Quran recitation: more than 240 reciters with their photos, filters by riwaya (Hafs, Warsh, Qalun…) and complete Quran only, favourites and a playlist
- Tadabbur: reflections for every surah, as video or sound only
- Tafsir: audio books of tafsir (such as Tafsir al-Tabari), organised by surah
- **Continue listening** where you stopped
- **Offline downloads**: download a whole reciter or single surahs, and tafsir, then listen without internet. Choose the folder and see the space used in Settings
- Keeps playing when you change page: a mini player in the title bar, and a small floating player when the window is hidden

### 🤲 Worship and Islamic tools
- **Athkar** 📿: morning, evening, after prayer, sleep, waking up and more, plus **daily-life duas** (travel, food, mosque, illness, rain, worry…), with a counter for each one, references checked against sunnah.com, and reminders
- **Tasbih** 🔢: the after-prayer tasbih step by step, the dhikr of the Sunnah, and your own
- **The 99 Names of Allah** 🌟 with the verses they come from
- **Hijri calendar** 🗓️ with Islamic events and the White Days, a first day of the week you choose, and a correction of −2 to +2 days
- **Sunnah fasting** 🌙: Mondays and Thursdays, the White Days, Arafah, Ashura, the first days of Dhul-Hijjah, six days of Shawwal, with reminders, "I fasted" and the days when fasting is not allowed
- **Ramadan** 🌙: countdown, iftar and suhoor times, a timetable, a fasting tracker, missed fasts to make up, and the odd nights of the last ten
- **Muslim radio** 📻 and the official **live streams from Makkah and Madinah**, with the time in Makkah

### ⚙️ Settings and app
- A side menu with search, or everything on one page
- 11 colour themes, including a dark theme
- 3 languages (Arabic, English, French)
- Reminder popup: choose how long it stays, its size and its corner, with a live preview
- Every change is saved automatically, with no "Save" button
- Runs in the system tray and opens when you log in
- Updates inside the app: see the download progress, keep using the app meanwhile, and restart when it suits you
- "Send feedback" from inside the app: report a problem or suggest an idea in a few clicks
- Anonymous usage statistics only if you turn them on (off by default)

---

## 🛠️ Tech stack

| Area | Technology |
| --- | --- |
| Desktop app | Electron |
| Interface | HTML / CSS / JavaScript (no framework) |
| Prayer times | Aladhan API, cached for offline use; calculated on the device with [PrayTimes](https://praytimes.org) when Aladhan can't be reached (city coordinates: [Open-Meteo](https://open-meteo.com), GeoNames data) |
| Quran data | Bundled Hafs, Qalun and Warsh text, Sahih International and 15 [QuranEnc.com](https://quranenc.com) translations (offline, text unchanged, version shown in the app) + AlQuran Cloud API for Muhammad Asad |
| Audio | mp3quran.net API |
| Build and distribution | electron-builder, GitHub Actions |
| Code quality | ESLint, Stylelint, Prettier, TypeScript type checks (JSDoc) |

---

## 📂 Project structure

```
src/
├── main/            # Electron main process (windows, IPC, settings, services)
├── preload/         # bridge between the pages and the system
├── shared/          # shared by both sides (IPC channels, prayer and fasting rules, Aladhan requests)
├── assets/          # icons, images, adhan sound, Microsoft Store tiles
└── renderer/
    ├── pages/       # HTML pages
    ├── js/          # logic of each page and feature (see src/renderer/js/README.md)
    ├── css/         # styles
    ├── data/        # bundled data (Quran, athkar...)
    ├── locales/     # translations (ar / en / fr)
    └── fonts/       # bundled fonts
docs/                # website (GitHub Pages) and screenshots
```

---

## 🚀 Development

```bash
npm install            # install dependencies
npm run dev            # run the app in development mode
npm run build          # build the installer
npm run build:linux    # build the Linux packages only
npm run lint           # all checks: code, types, architecture, CSS, translations, formatting
npm run lint:types     # type checks only (TypeScript on the JavaScript code)
npm run format         # format the code
npm run audit:check    # check dependencies for security advisories
npm run assets:store   # Microsoft Store images (after changing the app icon)
```

**Publishing a new version:** see [RELEASING.md](RELEASING.md).

**System requirements:** Windows 10 or later (64-bit), macOS 13 or later, Linux (x64 or arm64).
**For development:** Node.js 22.13 or later.

---

## 🤝 Contributing

1. 🍴 Fork the project, create a branch, make your change, then open a Pull Request
2. 🐛 Found a bug or have an idea? Open an [issue](https://github.com/yassindaboussi/Salaty/issues) or start a [discussion](https://github.com/yassindaboussi/Salaty/discussions)

---

## 📄 License

Released under the MIT license: see [LICENSE](LICENSE).

<div align="center">

Made with ❤️ by [Yassin Daboussi](mailto:salatytime@gmail.com)

</div>
