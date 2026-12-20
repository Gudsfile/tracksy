// Copy of Blowfish's assets/js/appearance.js (v3.12.0), changed to cycle the theme through
// light, dark and system and to share the choice with the app (see below). The meta,
// mermaid and logo parts are the theme's. Re-sync on theme upgrades.
// Blowfish: MIT License, Copyright (c) 2022 Nuno Coração, see THIRD_PARTY_NOTICES.md.

// Tracksy: the theme choice is shared with the app, which runs on the same origin
// (app/src/hooks/theme.constants.ts and useTheme.ts): key "tracksy-theme", values light,
// dark or system, "dark" class on <html>. Missing or unknown means system, which follows
// prefers-color-scheme live; an explicit choice is never overridden by the system.
// This script is loaded synchronously in <head>, so the theme applies before first paint.
const TRACKSY_THEME_KEY = "tracksy-theme";
const TRACKSY_THEMES = ["light", "dark", "system"];
const TRACKSY_DARK_QUERY = "(prefers-color-scheme: dark)";

const readTracksyTheme = () => {
  try {
    let stored = localStorage.getItem(TRACKSY_THEME_KEY);
    // Migration from the theme's own key, used by the blog before.
    const legacy = localStorage.getItem("appearance");
    if (stored === null && (legacy === "light" || legacy === "dark")) {
      stored = legacy;
      localStorage.setItem(TRACKSY_THEME_KEY, legacy);
    }
    if (legacy !== null) {
      localStorage.removeItem("appearance");
    }
    return TRACKSY_THEMES.includes(stored) ? stored : "system";
  } catch (e) {
    // localStorage is unavailable: follow the system
    return "system";
  }
};

var tracksyTheme = readTracksyTheme();

const isSystemDark = () => !!(window.matchMedia && window.matchMedia(TRACKSY_DARK_QUERY).matches);

const effectiveTracksyTheme = (theme) => (theme === "system" ? (isSystemDark() ? "dark" : "light") : theme);

const applyTracksyTheme = () => {
  document.documentElement.classList.toggle("dark", effectiveTracksyTheme(tracksyTheme) === "dark");
  // Read by custom.css to show the icon of the current choice in the theme buttons.
  document.documentElement.setAttribute("data-tracksy-theme", tracksyTheme);
};

applyTracksyTheme();

// Labels as in the app's ThemeToggle: "System (dark)", "Dark", "Light".
const tracksyThemeLabel = (theme) =>
  theme === "system" ? `System (${effectiveTracksyTheme("system")})` : theme === "dark" ? "Dark" : "Light";

const nextTracksyTheme = (theme) => TRACKSY_THEMES[(TRACKSY_THEMES.indexOf(theme) + 1) % TRACKSY_THEMES.length];

const updateSwitcherLabels = () => {
  const current = tracksyThemeLabel(tracksyTheme);
  const next = tracksyThemeLabel(nextTracksyTheme(tracksyTheme));
  for (const id of ["appearance-switcher", "appearance-switcher-mobile"]) {
    const button = document.getElementById(id);
    if (button) {
      button.setAttribute("aria-label", `Current theme: ${current}. Click to change to ${next}.`);
      button.setAttribute("title", current);
    }
  }
};

// After any change of the effective theme.
const refreshTracksyTheme = () => {
  applyTracksyTheme();
  updateMeta();
  updateMermaidTheme();
  updateSwitcherLabels();
  this.updateLogo?.(getTargetAppearance());
};

if (window.matchMedia) {
  window.matchMedia(TRACKSY_DARK_QUERY).addEventListener("change", () => {
    if (tracksyTheme === "system") {
      refreshTracksyTheme();
    } else {
      // The theme stays, but "System (light)" or "(dark)" in the labels changes.
      updateSwitcherLabels();
    }
  });
}

// A choice made in another tab, of the blog or of the app.
window.addEventListener("storage", (event) => {
  if (event.key === TRACKSY_THEME_KEY) {
    tracksyTheme = TRACKSY_THEMES.includes(event.newValue) ? event.newValue : "system";
    refreshTracksyTheme();
  }
});

// Mermaid dark mode support
var updateMermaidTheme = () => {
  if (typeof mermaid !== 'undefined') {
    const isDark = document.documentElement.classList.contains("dark");

    const mermaids = document.querySelectorAll('pre.mermaid');
    mermaids.forEach(e => {
      if (e.getAttribute('data-processed')) {
        // Already rendered, clean the processed attributes
        e.removeAttribute('data-processed');
        // Replace the rendered HTML with the stored text
        e.innerHTML = e.getAttribute('data-graph');
      } else {
        // First time, store the text
        e.setAttribute('data-graph', e.textContent);
      }
    });

    if (isDark) {
      initMermaidDark();
      mermaid.run();
    } else {
      initMermaidLight();
      mermaid.run();
    }
  }
}

window.addEventListener("DOMContentLoaded", (event) => {
  updateMeta();
  this.updateLogo?.(getTargetAppearance());

  // Initialize mermaid theme on page load
  updateMermaidTheme();

  updateSwitcherLabels();

  // Cycle light -> dark -> system, like the app.
  for (const id of ["appearance-switcher", "appearance-switcher-mobile"]) {
    const button = document.getElementById(id);
    if (button) {
      button.addEventListener("click", () => {
        tracksyTheme = nextTracksyTheme(tracksyTheme);
        try {
          localStorage.setItem(TRACKSY_THEME_KEY, tracksyTheme);
        } catch (e) {
          // localStorage is unavailable: the choice lasts until the next page
        }
        refreshTracksyTheme();
      });
    }
  }
});

var updateMeta = () => {
  var elem, style;
  elem = document.querySelector('body');
  style = getComputedStyle(elem);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', style.backgroundColor);
}

{{ if and (.Site.Params.Logo) (.Site.Params.SecondaryLogo) }}
{{ $primaryLogo := resources.Get .Site.Params.Logo }}
{{ $secondaryLogo := resources.Get .Site.Params.SecondaryLogo }}
{{ if and ($primaryLogo) ($secondaryLogo) }}
var updateLogo = (targetAppearance) => {
  var imgElems = document.querySelectorAll("img.logo");
  var logoContainers = document.querySelectorAll("span.logo");
  
  targetLogoPath = 
    targetAppearance == "{{ .Site.Params.DefaultAppearance }}" ?
    "{{ $primaryLogo.RelPermalink }}" : "{{ $secondaryLogo.RelPermalink }}"
  for (const elem of imgElems) {
    elem.setAttribute("src", targetLogoPath)
  }

  {{ if eq $primaryLogo.MediaType.SubType "svg" }}
  targetContent = 
    targetAppearance == "{{ .Site.Params.DefaultAppearance }}" ?
    `{{ $primaryLogo.Content | safeHTML }}` : `{{ $secondaryLogo.Content | safeHTML }}`
  for (const container of logoContainers) {
    container.innerHTML = targetContent;
  }
  {{ end }}
}
{{ end }}
{{- end }}

var getTargetAppearance = () => {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

window.addEventListener("DOMContentLoaded", (event) => {
  const scroller = document.getElementById("top-scroller");
  const footer = document.getElementById("site-footer");
  if(scroller && footer && scroller.getBoundingClientRect().top > footer.getBoundingClientRect().top) {
    scroller.hidden = true;
  }
});
