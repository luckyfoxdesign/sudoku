import translations from "./translations.json";

class I18n {
  locale = $state("en"); // Дефолт английский (основной язык)

  constructor() {
    // Язык теперь управляется из URL через +layout.svelte
    // localStorage не используется для избежания конфликтов
  }

  setLocale(newLocale) {
    this.locale = newLocale;
  }

  get t() {
    return translations[this.locale];
  }
}

export const i18n = new I18n();
