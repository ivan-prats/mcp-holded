/**
 * Thin Holded API client.
 * Base URL: https://api.holded.com/api
 * Auth: API key passed via `key` header.
 */

import fetch from "node-fetch";

export interface HoldedClientOptions {
  apiKey: string;
  baseUrl?: string;
}

export interface HoldedRequestOptions {
  method?: string;
  path: string;
  body?: unknown;
  query?: Record<string, string>;
}

export class HoldedClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(opts: HoldedClientOptions) {
    this.apiKey = opts.apiKey;
    this.baseUrl = opts.baseUrl ?? "https://api.holded.com/api";
  }

  async request<T = unknown>(opts: HoldedRequestOptions): Promise<T> {
    const url = new URL(`${this.baseUrl}${opts.path}`);
    if (opts.query) {
      for (const [k, v] of Object.entries(opts.query)) {
        url.searchParams.set(k, v);
      }
    }

    const res = await fetch(url.toString(), {
      method: opts.method ?? "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        key: this.apiKey,
      },
      ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Holded API ${res.status}: ${text}`);
    }

    // Some endpoints return empty body on success (e.g. DELETE)
    const text = await res.text();
    if (!text) return {} as T;
    return JSON.parse(text) as T;
  }
}
