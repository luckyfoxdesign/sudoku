import { redirect } from "@sveltejs/kit";

export const prerender = true;

// Редирект на английскую версию по умолчанию при SSR
export function load() {
  throw redirect(302, "/en/");
}
