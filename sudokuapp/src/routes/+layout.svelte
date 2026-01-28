<script>
    import favicon from "$lib/assets/favicon.svg";
    import "../app.css";
    import { i18n } from "$lib/i18n/i18n.svelte";

    let { children, data } = $props();

    const currentLang = $derived(data?.lang || "en");

    // Реактивно обновлять язык при изменении data
    $effect(() => {
        i18n.setLocale(currentLang);
    });

    const seo = $derived(i18n.t?.seo);

    // Установить lang атрибут на document.documentElement
    $effect(() => {
        if (typeof document !== "undefined") {
            document.documentElement.lang = currentLang;
        }
    });
</script>

<svelte:head>
    <!-- Basic Meta Tags -->
    <title>{seo.title}</title>
    <meta name="description" content={seo.description} />
    <meta name="keywords" content={seo.keywords} />
    <link rel="canonical" href={seo.url} />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content={seo.url} />
    <meta property="og:title" content={seo.title} />
    <meta property="og:description" content={seo.description} />
    <meta property="og:image" content={`${seo.url}${seo.ogImage}`} />
    <meta property="og:site_name" content={seo.siteName} />
    <meta property="og:locale" content={seo.locale} />

    <!-- Alternate languages для мультиязычности -->
    <link
        rel="alternate"
        hreflang="en"
        href="https://sudoku-playgame.com/en/"
    />
    <link
        rel="alternate"
        hreflang="ru"
        href="https://sudoku-playgame.com/ru/"
    />
    <link
        rel="alternate"
        hreflang="x-default"
        href="https://sudoku-playgame.com/en/"
    />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content={seo.url} />
    <meta name="twitter:title" content={seo.title} />
    <meta name="twitter:description" content={seo.description} />
    <meta name="twitter:image" content={`${seo.url}${seo.twitterImage}`} />

    <!-- JSON-LD Structured Data -->
    {@html `<script type="application/ld+json">${JSON.stringify(seo.structuredData)}<\/script>`}
</svelte:head>

{@render children()}
