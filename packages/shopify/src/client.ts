import { CommerceError } from "@freshcery/core";

/**
 * Pinned Storefront API version. Shopify versions are dated and deprecate on a
 * schedule; override with the `apiVersion` option.
 */
export const DEFAULT_API_VERSION = "2026-10";

export interface StorefrontClientOptions {
  /** e.g. "my-store.myshopify.com" (a protocol or trailing slash is tolerated). */
  domain: string;
  /** The public Storefront API access token. */
  storefrontToken: string;
  apiVersion?: string;
  /** ISO 3166 country code for `@inContext` pricing, e.g. "GB". */
  country?: string;
  /** Language code for `@inContext`, e.g. "EN". */
  language?: string;
  fetchImpl?: typeof fetch;
}

export interface StorefrontClient {
  /**
   * Run a GraphQL document and resolve to its `data`. Documents must declare
   * `$country: CountryCode, $language: LanguageCode` and use
   * `@inContext(country: $country, language: $language)`.
   */
  query<T>(document: string, variables?: Record<string, unknown>): Promise<T>;
}

function normalizeHost(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

export function createStorefrontClient(options: StorefrontClientOptions): StorefrontClient {
  const endpoint = `https://${normalizeHost(options.domain)}/api/${
    options.apiVersion ?? DEFAULT_API_VERSION
  }/graphql.json`;
  const fetchImpl = options.fetchImpl ?? fetch;

  return {
    async query<T>(document: string, variables: Record<string, unknown> = {}): Promise<T> {
      let response: Response;
      try {
        response = await fetchImpl(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-Shopify-Storefront-Access-Token": options.storefrontToken,
          },
          body: JSON.stringify({
            query: document,
            variables: {
              ...variables,
              country: options.country ?? null,
              language: options.language ?? null,
            },
          }),
        });
      } catch (error) {
        throw new CommerceError(
          error instanceof Error ? error.message : "The Shopify Storefront API is unreachable.",
          0,
          error,
        );
      }

      const text = await response.text();
      let payload: unknown = null;
      if (text) {
        try {
          payload = JSON.parse(text);
        } catch {
          payload = text;
        }
      }

      if (!response.ok) {
        throw new CommerceError(
          `Shopify Storefront API request failed (${response.status}).`,
          response.status,
          payload,
        );
      }

      const body = (payload ?? {}) as { data?: T; errors?: unknown };
      if (Array.isArray(body.errors) && body.errors.length > 0) {
        const first = body.errors[0] as { message?: unknown } | undefined;
        throw new CommerceError(
          typeof first?.message === "string" ? first.message : "Shopify returned a GraphQL error.",
          502,
          body.errors,
        );
      }

      return body.data as T;
    },
  };
}
