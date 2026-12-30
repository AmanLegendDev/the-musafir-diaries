// Keep CMS text inside the JSON payload even when it contains a closing script tag.
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
