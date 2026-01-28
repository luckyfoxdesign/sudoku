<script>
    import { i18n } from "$lib/i18n/i18n.svelte";

    const { t } = $derived(i18n);
</script>

<div class="max-w-4xl p-6 dark:text-white">
    <h1 class="text-3xl font-bold mb-4">{t.howToPlay.title}</h1>
    <div class="space-y-6">
        <p class="text-lg dark:text-white">{t.howToPlay.description}</p>

        <div>
            <p class="font-semibold text-lg mb-2">{t.howToPlay.rulesTitle}</p>
            <ul class="list-disc list-inside space-y-2">
                {#each t.howToPlay.rules as rule}
                    <li>{rule}</li>
                {/each}
            </ul>
        </div>

        <div>
            <p class="font-semibold text-lg mb-2">{t.howToPlay.startTitle}</p>
            <ul class="list-disc list-inside space-y-2">
                {#each t.howToPlay.startTips as tip}
                    <li>{tip}</li>
                {/each}
            </ul>
        </div>
    </div>
</div>
