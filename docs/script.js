// Salaty Time website: language, download button for the visitor's system, screenshot tabs.
(function () {
    "use strict";

    const TEXT = window.SITE_TEXT;
    const LANGS = ["en", "ar", "fr"];
    const RELEASE = "https://github.com/yassindaboussi/Salaty/releases/latest/download/";
    const FILES = {
        windows: { name: "Windows", file: "Salaty-Time-Setup.exe" },
        mac: { name: "macOS", file: "Salaty-Time-mac-universal.dmg" },
        linux: { name: "Linux", file: "Salaty-Time-linux-amd64.deb" },
    };
    const ICONS = {
        windows: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5.5 10.5 4.5v7H3zm0 13 7.5 1v-7H3zm8.5 1.1L21 21V12.5h-9.5zm0-15.2v7.1H21V3z"/></svg>',
        mac: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.4-.9-2.4-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z"/></svg>',
        linux: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c-2.2 0-3.6 1.9-3.6 4.6 0 1.6.4 2.6-.6 4.2C6.6 12.6 5 14.5 5 17c0 .9.3 1.7.8 2.3-.6.3-1 .8-.9 1.4.2 1 1.8 1.3 3.6 1.3 1.2 0 2.3-.4 3.5-.4s2.3.4 3.5.4c1.8 0 3.4-.3 3.6-1.3.1-.6-.3-1.1-.9-1.4.5-.6.8-1.4.8-2.3 0-2.5-1.6-4.4-2.8-6.2-1-1.6-.6-2.6-.6-4.2C15.6 3.9 14.2 2 12 2zm-1.5 4c.4 0 .7.5.7 1s-.3 1-.7 1-.7-.5-.7-1 .3-1 .7-1zm3 0c.4 0 .7.5.7 1s-.3 1-.7 1-.7-.5-.7-1 .3-1 .7-1zM12 9c.9 0 2 .5 2 1s-1.1 1.2-2 1.2-2-.7-2-1.2 1.1-1 2-1z"/></svg>',
    };

    document.documentElement.classList.add("js");
    let lang = "en";

    // ---------- Language ----------
    function pickLanguage() {
        const fromUrl = new URLSearchParams(location.search).get("lang");
        if (LANGS.includes(fromUrl)) return fromUrl;
        try {
            const saved = localStorage.getItem("salaty-language");
            if (LANGS.includes(saved)) return saved;
        } catch (e) { /* storage blocked */ }
        const browser = (navigator.language || "en").slice(0, 2).toLowerCase();
        return LANGS.includes(browser) ? browser : "en";
    }

    const t = (key) => (TEXT[lang] && TEXT[lang][key]) || TEXT.en[key] || "";

    function applyLanguage(next) {
        lang = next;
        const root = document.documentElement;
        root.lang = lang;
        root.dir = lang === "ar" ? "rtl" : "ltr";
        document.title = t("meta.title");
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const value = t(el.getAttribute("data-i18n"));
            if (value) el.textContent = value;
        });
        document.querySelectorAll(".lang button").forEach((b) => {
            b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
        });
        document.querySelectorAll("[data-shot]").forEach((img) => {
            img.src = "screenshots/" + lang + "/" + img.dataset.shot + ".webp";
        });
        showTab(currentTab, false);
        setPrimaryButton();
        try { localStorage.setItem("salaty-language", lang); } catch (e) { /* storage blocked */ }
    }

    document.querySelectorAll(".lang button").forEach((b) => {
        b.addEventListener("click", () => applyLanguage(b.dataset.lang));
    });

    // ---------- Download button for the visitor's system ----------
    function detectOs() {
        const ua = navigator.userAgent;
        const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
        if (/Android|iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(platform))) return "mobile";
        if (/Win/i.test(platform) || /Windows/i.test(ua)) return "windows";
        if (/Mac/i.test(platform) || /Mac OS/i.test(ua)) return "mac";
        if (/Linux|X11|CrOS/i.test(platform + ua)) return "linux";
        return null;
    }
    const os = detectOs();

    function setPrimaryButton() {
        const btn = document.getElementById("primary-download");
        const label = document.getElementById("primary-label");
        const icon = btn.querySelector(".os-icon");
        const note = document.getElementById("cta-note");
        if (os && FILES[os]) {
            btn.href = RELEASE + FILES[os].file;
            label.textContent = t("cta.downloadFor").replace("{os}", FILES[os].name);
            icon.innerHTML = ICONS[os];
        } else {
            btn.href = "#download";
            label.textContent = t("cta.download");
            icon.textContent = "";
        }
        note.textContent = os === "mobile" ? t("cta.mobile") : t("cta.note");
    }

    if (os && FILES[os]) {
        const card = document.querySelector('.dl-card[data-os="' + os + '"]');
        if (card) card.classList.add("is-yours");
    }

    // ---------- Screenshot tabs (WAI-ARIA tabs pattern) ----------
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const panel = document.getElementById("tour-panel");
    const tourImg = document.getElementById("tour-img");
    const caption = document.getElementById("tour-caption");
    let currentTab = "index";

    function showTab(name, focus) {
        currentTab = name;
        tabs.forEach((tab) => {
            const on = tab.dataset.tab === name;
            tab.setAttribute("aria-selected", String(on));
            tab.tabIndex = on ? 0 : -1;
            if (on) {
                panel.setAttribute("aria-labelledby", tab.id);
                if (focus) tab.focus();
            }
        });
        tourImg.src = "screenshots/" + lang + "/" + name + ".webp";
        caption.textContent = t("cap." + name);
        tourImg.alt = caption.textContent;
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => showTab(tab.dataset.tab, false));
        tab.addEventListener("keydown", (e) => {
            const rtl = document.documentElement.dir === "rtl";
            let next = null;
            if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = (i + 1) % tabs.length;
            if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = (i - 1 + tabs.length) % tabs.length;
            if (e.key === "Home") next = 0;
            if (e.key === "End") next = tabs.length - 1;
            if (next === null) return;
            e.preventDefault();
            showTab(tabs[next].dataset.tab, true);
        });
    });

    // Load the other screenshots once the page is idle, so tab changes are instant
    function preloadTabs() {
        tabs.forEach((tab) => {
            const img = new Image();
            img.src = "screenshots/" + lang + "/" + tab.dataset.tab + ".webp";
        });
    }

    // ---------- Small touches ----------
    const nav = document.querySelector(".nav");
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const revealTargets = document.querySelectorAll(".card, .trust > div, .dl-card, .tour-panel");
    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("in");
                io.unobserve(entry.target);
            });
        }, { rootMargin: "0px 0px -60px 0px" });
        revealTargets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
    }

    document.getElementById("year").textContent = String(new Date().getFullYear());

    // The latest release (the page is static; the version in the HTML stays if GitHub can't be reached)
    fetch("https://api.github.com/repos/yassindaboussi/Salaty/releases/latest")
        .then((res) => (res.ok ? res.json() : null))
        .then((release) => {
            if (release && release.tag_name) document.getElementById("latest-version").textContent = release.tag_name;
        })
        .catch(() => {});

    applyLanguage(pickLanguage());
    if ("requestIdleCallback" in window) requestIdleCallback(preloadTabs);
    else setTimeout(preloadTabs, 2000);
})();
