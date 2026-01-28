<script>
    import { i18n } from "$lib/i18n/i18n.svelte";
    const { t } = $derived(i18n);
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

    let { newGame, restartGame, clearCell, fillValue } = $props();
</script>

<div class="flex flex-col sm:flex-row gap-y-2 text-base sm:text-2xl">
    <div class="flex gap-x-2">
        <button
            onclick={newGame}
            class="px-2 py-2 sm:px-3 md:px-4 rounded-lg
            bg-amber-500 text-white cursor-pointer hover:bg-amber-600"
        >
            {t.ui.newGame}
        </button>
        <button
            onclick={restartGame}
            class="px-4 py-2 rounded-lg
            bg-amber-500 text-white cursor-pointer hover:bg-amber-600"
        >
            {t.ui.restart}
        </button>
    </div>
    <button
        onclick={clearCell}
        class="sm:ml-auto w-full sm:w-max px-4 py-2 rounded-lg
        bg-amber-900 text-white border-amber-900 cursor-pointer hover:bg-amber-950"
    >
        {t.ui.clearValue}
    </button>
</div>
<div class="flex justify-between text-xl mt-6 sm:text-2xl md:text-3xl">
    {#each numbers as number, i}
        <button
            onclick={() => fillValue(i + 1)}
            class="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-sm
        bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer"
        >
            {number}
        </button>
    {/each}
</div>
