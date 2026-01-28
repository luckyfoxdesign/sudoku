/**
 * Google Analytics 4 event tracking utility
 */

/**
 * Send event to GA4
 * @param {string} eventName - Name of the event
 * @param {Object} params - Event parameters
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}

// Game events
export function trackGameStart() {
  trackEvent("game_start");
}

export function trackGameComplete(timeSeconds) {
  trackEvent("game_complete", { time_seconds: timeSeconds });
}

export function trackNewGame() {
  trackEvent("new_game");
}

export function trackRestartGame() {
  trackEvent("restart_game");
}

export function trackGameOver(errorsCount) {
  trackEvent("game_over", { errors_count: errorsCount });
}

export function trackMakeError(errorNumber) {
  trackEvent("make_error", { error_number: errorNumber });
}

// Cell events
export function trackSelectCell(col, row, inputMethod = "click") {
  trackEvent("select_cell", { col, row, input_method: inputMethod });
}

export function trackFillDigit(digit, inputMethod = "click") {
  trackEvent("fill_digit", { digit, input_method: inputMethod });
}

export function trackClearCell(inputMethod = "click") {
  trackEvent("clear_cell", { input_method: inputMethod });
}

// UI events
export function trackToggleTheme(theme) {
  trackEvent("toggle_theme", { theme });
}

export function trackChangeLanguage(language) {
  trackEvent("change_language", { language });
}
