<script>
    import { i18n } from "$lib/i18n/i18n.svelte";
    import { goto } from "$app/navigation";
    import { trackChangeLanguage } from "$lib/utils/analytics.js";

    const currentLocale = $derived(i18n.locale);

    function switchLanguage(lang) {
        trackChangeLanguage(lang);
        goto(`/${lang}/`);
    }
</script>

<div class="flex gap-2">
    <button
        onclick={() => switchLanguage("ru")}
        class="px-4 py-2 rounded-lg border cursor-pointer hover:bg-indigo-600 hover:text-white
           {currentLocale === 'ru'
            ? 'bg-indigo-500 text-white border-indigo-500'
            : 'bg-white text-gray-700 border-gray-300'}"
    >
        RU
    </button>
    <button
        onclick={() => switchLanguage("en")}
        class="px-4 py-2 rounded-lg border cursor-pointer hover:bg-indigo-600 hover:text-white
           {currentLocale === 'en'
            ? 'bg-indigo-500 text-white border-indigo-500'
            : 'bg-white text-gray-700 border-gray-300'}"
    >
        EN
    </button>
</div>
