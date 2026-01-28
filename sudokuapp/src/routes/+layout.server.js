export const prerender = true;
export const trailingSlash = "always";

// Установить язык в зависимости от маршрута
export async function load({ url }) {
  const isRussian = url.pathname.startsWith("/ru");
  return {
    lang: isRussian ? "ru" : "en",
  };
}
