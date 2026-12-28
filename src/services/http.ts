import CookieManager from "@preeternal/react-native-cookie-manager";
import { Platform } from "react-native";

import { ENDPOINTS } from "./config";

export type Page = {
    html: string;
    url: string;
    status: number;
};

export const clearCookies = async () => {
    await CookieManager.clearAll();
};

const MAX_REDIRECTS = 20;
const REDIRECT_STATUSES = [301, 302, 303, 307, 308];

// iPhones need to follow the redirects by hand.
const fetchFollowingRedirects = async (url: string, init: RequestInit) => {
    let currentUrl = url;
    let currentInit: RequestInit = { ...init, redirect: "manual" };

    for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
        const response = await fetch(currentUrl, currentInit);
        const location = response.headers.get("location");
        if (!location || !REDIRECT_STATUSES.includes(response.status)) {
            return response;
        }

        const nextUrl = new URL(location, currentUrl);
        const { method = "GET" } = currentInit;
        const becomesGet =
            (response.status === 303 && method !== "HEAD") ||
            (response.status < 303 && method === "POST");
        if (becomesGet) {
            const headers = { ...(currentInit.headers as Record<string, string>) };
            delete headers["Content-Type"];
            currentInit = { ...currentInit, method: "GET", body: undefined, headers };
        } else if (currentInit.body && nextUrl.origin !== new URL(currentUrl).origin) {
            // Security check
            throw new Error("Redirect would send the request body to another origin");
        }
        currentUrl = nextUrl.toString();
    }
    throw new Error("Too many redirects");
};

export const request = async (url: string, options: RequestInit = {}): Promise<Page> => {
    let body = options.body;
    let headers: Record<string, string> = {
        ...((options.headers as Record<string, string>) ?? {}),
    };

    if (body instanceof URLSearchParams) {
        body = body.toString();
        headers["Content-Type"] = "application/x-www-form-urlencoded";
    }

    const init: RequestInit = { ...options, body, headers, credentials: "include" };
    const response = await (Platform.OS === "ios"
        ? fetchFollowingRedirects(url, init)
        : fetch(url, init));
    const html = await response.text();
    const page = { html, url: response.url || url, status: response.status };
    return page;
};

export type PostIndexOptions = {
    action?: string;
    lang?: string;
    signal?: AbortSignal;
};

export const postIndex = async (
    op: string,
    dir: string,
    { action = "", lang = "PT", signal }: PostIndexOptions = {},
) => {
    const body = new URLSearchParams({ op, dir, action, "current-lg": lang, key: "" });
    return request(ENDPOINTS.sas.index, { method: "POST", body, signal });
};
