<div align="center">

# 🕌 Salaty Time

Une application islamique complète pour ordinateur : heures de prière, le Saint Coran, les athkar et plus encore, dans une seule application légère

[![Version](https://img.shields.io/github/v/release/yassindaboussi/Salaty?label=version&color=yellow)](https://github.com/yassindaboussi/Salaty/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-informational)](#-téléchargement)

[English](README.md) · [العربية](README.ar.md) · **Français**

</div>

---

## 📑 Sommaire

- [Aperçu](#-aperçu)
- [Téléchargement](#-téléchargement)
- [Captures d'écran](#-captures-décran)
- [Fonctionnalités](#-fonctionnalités)
- [Technologies](#️-technologies)
- [Structure du projet](#-structure-du-projet)
- [Développement](#-développement)
- [Contribuer](#-contribuer)
- [Licence](#-licence)

---

## 🌙 Aperçu

Une application de bureau qui réunit ce dont un musulman a besoin au quotidien : les heures de prière, un lecteur du Coran, une archive audio de récitations, de tadabbur et de tafsir, les hadiths, les athkar et d'autres outils islamiques. Elle est disponible en arabe, en anglais et en français, et la plupart des fonctionnalités importantes marchent sans connexion Internet.

---

## 📥 Téléchargement

| Système | Fichier | Remarques |
| --- | --- | --- |
| Windows 10/11 | [Salaty-Time-Setup.exe](https://github.com/yassindaboussi/Salaty/releases/latest/download/Salaty-Time-Setup.exe) | 64 bits |
| macOS 13+ | [Salaty-Time-mac-universal.dmg](https://github.com/yassindaboussi/Salaty/releases/latest/download/Salaty-Time-mac-universal.dmg) | Apple silicon et Intel |
| Linux | [Salaty-Time-linux-amd64.deb](https://github.com/yassindaboussi/Salaty/releases/latest/download/Salaty-Time-linux-amd64.deb) | Ubuntu, Debian, Linux Mint. Les versions arm64 et AppImage pour les autres distributions sont sur la [page des versions](https://github.com/yassindaboussi/Salaty/releases/latest) |

- **Windows :** l'installateur n'est pas encore signé numériquement, Windows peut donc afficher « Windows a protégé votre ordinateur » (SmartScreen) : cliquez sur **Informations complémentaires**, puis sur **Exécuter quand même**.
- **macOS :** l'application n'est pas notariée par Apple : ouvrez-la une fois, puis dans **Réglages Système → Confidentialité et sécurité**, cliquez sur **Ouvrir quand même**.
- **Mises à jour :** l'application trouve elle-même les nouvelles versions. Sous Windows et Linux, elle les installe ; sous macOS, elle ouvre la page de téléchargement.
- **Vérifier votre téléchargement :** chaque version contient `SHA256SUMS.txt`, et chaque fichier possède une attestation de build GitHub : `gh attestation verify <fichier> --repo yassindaboussi/Salaty`

---

## 📸 Captures d'écran

<div align="center">
<img src="docs/screenshots/fr/index.webp" width="49%" alt="Heures de prière" />
<img src="docs/screenshots/fr/features.webp" width="49%" alt="Toutes les fonctionnalités" />
<br/>
<img src="docs/screenshots/fr/quran.webp" width="49%" alt="Saint Coran avec traduction" />
<img src="docs/screenshots/fr/hadith.webp" width="49%" alt="Un hadith avec son explication" />
<br/>
<img src="docs/screenshots/fr/albums.webp" width="49%" alt="Archive audio" />
<img src="docs/screenshots/fr/asma.webp" width="49%" alt="Les 99 noms d'Allah" />
<br/>
<img src="docs/screenshots/fr/athkar.webp" width="49%" alt="Athkar" />
<img src="docs/screenshots/fr/prayer-tracker.webp" width="49%" alt="Suivi des prières" />
<br/>
<img src="docs/screenshots/fr/ramadan.webp" width="49%" alt="Ramadan" />
<img src="docs/screenshots/fr/fasting.webp" width="49%" alt="Jeûnes surérogatoires" />
<br/>
<img src="docs/screenshots/fr/tasbih.webp" width="49%" alt="Tasbih" />
<img src="docs/screenshots/fr/hijri-calendar.webp" width="49%" alt="Calendrier hégirien" />
<br/>
<img src="docs/screenshots/fr/livestreams.webp" width="49%" alt="Direct de La Mecque et Médine" />
<img src="docs/screenshots/fr/settings.webp" width="49%" alt="Paramètres" />
</div>

---

## ✨ Fonctionnalités

### 🕌 Heures de prière
- **Recherche de ville** : tapez votre ville et choisissez la bonne (région et comté affichés). Les horaires utilisent ses coordonnées exactes
- Détection de votre position au démarrage (désactivable), plusieurs lieux enregistrés, et un **mode Voyage** qui propose de changer de lieu quand vous voyagez
- Carte de la prière actuelle : l'heure de fin de la prière, l'heure de Duha, et les moments où l'on ne fait pas de prière surérogatoire
- Adhan à l'heure de la prière, réglable pour chaque prière (adhan complet, tonalité courte, notification seule ou désactivé), et rappel facultatif un nombre de minutes choisi avant
- Choix de la voix de l'adhan : quatre enregistrements (La Mecque par défaut, Médine, Alep, un adhan court), votre propre fichier audio, et une voix à part pour Fajr
- **Rappels vocaux** en arabe, anglais ou français : « la prière approche », et un hadith avant et après l'adhan
- Méthode de calcul choisie automatiquement selon votre lieu, ou parmi 23 méthodes (Ligue islamique mondiale, Umm al-Qura, Karachi, ISNA…), et Asr selon l'avis majoritaire ou hanafite
- Jumu'a affichée à la place de Dhuhr le vendredi
- Horaires calculés sur votre appareil quand internet ou le service en ligne n'est pas disponible, même à la première utilisation
- Horaires supplémentaires à afficher : lever et coucher du soleil, milieu de la nuit et dernier tiers
- Format 24 heures ou 12 heures
- Un petit widget sur le bureau avec les cinq prières et le temps restant avant la prochaine, qui peut rester au premier plan
- Un calendrier mensuel des horaires avec les dates hégiriennes, exportable en PDF
- **Suivi des prières** : marquez chaque prière à l'heure ou en retard, voyez la semaine et les 30 derniers jours, avec une option « jour excusé ». Enregistré uniquement sur votre ordinateur

### 📖 Saint Coran
- Un lecteur qui affiche les versets en texte continu, comme dans le Mushaf, et non une carte par verset, aux couleurs de l'application ou sur une **page papier** crème
- Navigation par sourate ou par juz
- Trois riwayat : Hafs, Qalun et Warsh (texte de Qalun et Warsh du Complexe du Roi Fahd), toutes disponibles hors connexion
- 17 traductions : Sahih International et Muhammad Asad en anglais, et 15 traductions de QuranEnc.com (français, espagnol, allemand, turc, indonésien, ourdou, bengali, persan, portugais, néerlandais, bosnien, albanais, hindi, swahili, chinois), toutes hors ligne sauf Asad
- Tafsir court (Al-Mukhtasar de Tafsir Center for Quranic Studies, via QuranEnc.com) pour chaque verset en arabe et français, hors ligne : l’icône livre d’un verset ou son menu
- Reprise de la lecture là où vous vous êtes arrêté, et signets sur n'importe quel verset
- Copie d'un verset, seul ou avec sa référence
- Une copie complète du Coran dans l'application, utilisée automatiquement hors connexion
- Recherche d'un mot dans tous les versets, ou dans une sourate
- Écoute pendant la lecture : choisissez un récitateur, le verset récité est suivi à l'écran, Espace pour lire ou mettre en pause, et les sourates téléchargées se lisent hors ligne
- Numéros de versets dessinés dans le style de chaque riwaya
- Réglage de la taille du texte (aussi en pinçant le pavé tactile), chiffres arabes ou occidentaux, et mode plein écran

### 📚 Hadiths
- Des hadiths avec leur explication, leurs enseignements et leur degré, par thème, de [HadeethEnc.com](https://hadeethenc.com) (texte inchangé, version affichée dans l'application) : 1 790 en français, 2 328 en anglais et 3 582 en arabe, tous hors ligne
- Recherche avec ou sans les signes diacritiques arabes, hadiths enregistrés, et reprise au dernier hadith lu

### 🎧 Archive audio
- Récitation du Coran : plus de 240 récitateurs avec leur photo, filtres par riwaya (Hafs, Warsh, Qalun…) et Coran complet seulement, favoris et liste de lecture
- Tadabbur : des méditations pour chaque sourate, en vidéo ou en audio seul
- Tafsir : des livres de tafsir audio (comme le Tafsir d'al-Tabari), classés par sourate
- **Reprendre l'écoute** là où vous vous êtes arrêté
- **Téléchargements hors ligne** : téléchargez un récitateur entier ou quelques sourates, et les tafsir, puis écoutez sans internet. Choisissez le dossier et voyez l'espace utilisé dans les Paramètres
- La lecture continue quand vous changez de page : un mini lecteur dans la barre de titre, et un petit lecteur flottant quand la fenêtre est cachée

### 🤲 Adoration et outils islamiques
- **Athkar** 📿 : matin, soir, après la prière, coucher, réveil et plus, ainsi que des **invocations de la vie quotidienne** (voyage, repas, mosquée, maladie, pluie, soucis…), avec un compteur pour chacun, des références vérifiées sur sunnah.com, et des rappels
- **Tasbih** 🔢 : le tasbih après la prière étape par étape, les dhikr de la Sunna, et les vôtres
- **Les 99 noms d'Allah** 🌟 avec les versets d'où ils viennent
- **Calendrier hégirien** 🗓️ avec les événements islamiques et les Jours blancs, le premier jour de la semaine au choix, et une correction de −2 à +2 jours
- **Jeûnes surérogatoires** 🌙 : lundis et jeudis, Jours blancs, Arafat, Achoura, les premiers jours de Dhou al-Hijja, six jours de Chawwal, avec des rappels, « J'ai jeûné » et les jours où il ne faut pas jeûner
- **Ramadan** 🌙 : compte à rebours, heures de l'iftar et du suhoor, calendrier, suivi du jeûne, jours à rattraper, et nuits impaires des dix dernières
- **Radio islamique** 📻 et les **directs officiels de La Mecque et Médine**, avec l'heure à La Mecque

### ⚙️ Paramètres et application
- Un menu latéral avec recherche, ou tout sur une seule page
- 11 thèmes de couleurs, dont un thème sombre
- 3 langues (arabe, anglais, français)
- Fenêtre de rappel : choisissez sa durée, sa taille et son coin, avec un aperçu en direct
- Chaque modification est enregistrée automatiquement, sans bouton « Enregistrer »
- Tourne dans la zone de notification et s'ouvre à la connexion
- Mises à jour dans l'application : suivez le téléchargement, continuez à utiliser l'application, et redémarrez quand cela vous convient
- « Envoyer un avis » depuis l'application : signalez un problème ou proposez une idée en quelques clics
- Statistiques d'utilisation anonymes seulement si vous les activez (désactivées par défaut)

---

## 🛠️ Technologies

| Domaine | Technologie |
| --- | --- |
| Application de bureau | Electron |
| Interface | HTML / CSS / JavaScript (sans framework) |
| Heures de prière | API Aladhan, mise en cache pour le mode hors connexion ; calculées sur l'appareil avec [PrayTimes](https://praytimes.org) quand Aladhan est injoignable (coordonnées des villes : [Open-Meteo](https://open-meteo.com), données GeoNames) |
| Données du Coran | Texte Hafs, Qalun et Warsh, traductions Sahih International et 15 traductions de [QuranEnc.com](https://quranenc.com) intégrées (hors connexion, texte non modifié, version affichée dans l'app) + API AlQuran Cloud pour Muhammad Asad |
| Audio | API mp3quran.net |
| Build et distribution | electron-builder, GitHub Actions |
| Qualité du code | ESLint, Stylelint, Prettier, vérification des types TypeScript (JSDoc) |

---

## 📂 Structure du projet

```
src/
├── main/            # processus principal Electron (fenêtres, IPC, paramètres, services)
├── preload/         # pont entre les pages et le système
├── shared/          # partagé par les deux côtés (canaux IPC, règles de prière et de jeûne, requêtes Aladhan)
├── assets/          # icônes, images, son de l'adhan, images du Microsoft Store
└── renderer/
    ├── pages/       # pages HTML
    ├── js/          # logique de chaque page et fonctionnalité (voir src/renderer/js/README.md)
    ├── css/         # styles
    ├── data/        # données intégrées (Coran, athkar...)
    ├── locales/     # traductions (ar / en / fr)
    └── fonts/       # polices intégrées
docs/                # site web (GitHub Pages) et captures d'écran
```

---

## 🚀 Développement

```bash
npm install            # installer les dépendances
npm run dev            # lancer l'application en mode développement
npm run build          # construire l'installateur
npm run build:linux    # construire uniquement les paquets Linux
npm run lint           # toutes les vérifications : code, types, architecture, CSS, traductions, format
npm run lint:types     # vérification des types uniquement (TypeScript sur le code JavaScript)
npm run format         # formater le code
npm run audit:check    # vérifier les failles de sécurité des dépendances
npm run assets:store   # images du Microsoft Store (après un changement d'icône)
```

**Publier une nouvelle version :** voir [RELEASING.md](RELEASING.md) (en anglais).

**Configuration requise :** Windows 10 ou plus récent (64 bits), macOS 13 ou plus récent, Linux (x64 ou arm64).
**Pour le développement :** Node.js 22.13 ou plus récent.

---

## 🤝 Contribuer

1. 🍴 Forkez le projet, créez une branche, faites votre modification, puis ouvrez une Pull Request
2. 🐛 Un bug ou une idée ? Ouvrez une [issue](https://github.com/yassindaboussi/Salaty/issues) ou lancez une [discussion](https://github.com/yassindaboussi/Salaty/discussions)

---

## 📄 Licence

Publié sous licence MIT : voir [LICENSE](LICENSE).

<div align="center">

Fait avec ❤️ par [Yassin Daboussi](mailto:salatytime@gmail.com)

</div>
