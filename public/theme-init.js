try {
  const theme = window.localStorage.getItem("gerritdiff-theme");
  if (
    theme === "dark" ||
    theme === "light" ||
    theme === "polygerrit-light" ||
    theme === "polygerrit-dark" ||
    theme === "gwt-legacy"
  ) {
    document.documentElement.dataset.theme = theme;
  }
} catch {
  // Storage may be unavailable in privacy-restricted browser contexts.
}
