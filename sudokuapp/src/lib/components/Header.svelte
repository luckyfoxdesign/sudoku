<script>
    import { onMount } from "svelte";
    import DarkMode from "$lib/components/DarkMode.svelte";
    import LightMode from "$lib/components/LightMode.svelte";
    import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
    import logo from "$lib/assets/sudoku-logo.png";
    import { i18n } from "$lib/i18n/i18n.svelte";
    import { trackToggleTheme } from "$lib/utils/analytics.js";

    const { t } = $derived(i18n);

    let isDark = $state(false);

    onMount(() => {
        isDark = document.documentElement.classList.contains("dark");
    });

    function toggleTheme() {
        isDark = !isDark;

        document.documentElement.classList.toggle("dark", isDark);
        localStorage.theme = isDark ? "dark" : "light";
        trackToggleTheme(isDark ? "dark" : "light");
    }
</script>

<header class="flex flex-row mx-2">
    <div class="flex flex-row items-center gap-3">
        <div>
            <img
                src={logo}
                alt="Sudoku game logo - puzzle solving application"
            />
        </div>
        <p>Sudoku</p>
    </div>
    <div class="ml-auto flex gap-x-4">
        <LanguageSwitcher />
        <button
            class="px-4 py-2 rounded-lg border @sm:w-30 cursor-pointer text-gray-700 dark:text-white border-gray-300 hover:bg-indigo-600 hover:text-white"
            onclick={toggleTheme}
            aria-label="Toggle theme"
        >
            <div class="flex gap-x-2 items-center">
                {#if isDark}
                    <DarkMode />
                    <span class="hidden @sm:inline">{t.modes.dark}</span>
                {:else}
                    <LightMode />
                    <span class="hidden @sm:inline">{t.modes.light}</span>
                {/if}
            </div>
        </button>
    </div>
</header>
