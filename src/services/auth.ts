import { parse } from "node-html-parser";

import { StoppedError, withDeadline } from "@/utils/deadline";
import { isStudentEmail, normalizeStudentEmail, toPortalUserId } from "@/utils/student-email";

import { ENDPOINTS, IDP_BASE_URL, SAS_MOBILE_BASE_URL } from "./config";
import { clearCookies, postIndex, request, type Page } from "./http";

export type LoginCredentials = {
    name: string;
    password: string;
};

/**
 * - `rejected`: the identity provider refused the credentials.
 * - `unavailable`: network failure, timeout or a page the flow did not expect.
 * - `cancelled`: aborted by the caller or replaced by a newer login.
 */
export type LoginErrorKind = "rejected" | "unavailable" | "cancelled";

/** The message ends up in logs, so it must never carry HTML, SAML data or credentials. */
export class LoginError extends Error {
    readonly kind: LoginErrorKind;

    constructor(kind: LoginErrorKind, detail: string) {
        super(`Login ${kind}: ${detail}`);
        this.name = "LoginError";
        this.kind = kind;
    }
}

export const isRejectedLogin = (error: unknown) =>
    error instanceof LoginError && error.kind === "rejected";

const LOGIN_TIMEOUT = 20000;

const LOGOUT_TIMEOUT = 10000;

/** The login or logout in progress. */
let activeWork: AbortController | null = null;
/** Who the session in the cookie jar belongs to. */
let sessionUser: string | null = null;

const isAt = (page: Page, baseUrl: string) => page.url.startsWith(`${baseUrl}/`);

/** Query strings can hold SAML data, so they stay out of error messages. */
const withoutQueries = (text: string) => text.replace(/[?#]\S*/g, "");

const describe = (page: Page) => `status ${page.status}, url ${withoutQueries(page.url)}`;

const unexpectedPage = (step: string, problem: string, page: Page) =>
    new LoginError("unavailable", `${step}: ${problem} (${describe(page)})`);

const getSaml = (html: string) => {
    const root = parse(html);
    const saml = root.querySelector('input[name="SAMLResponse"]')?.getAttribute("value");
    const relay = root.querySelector('input[name="RelayState"]')?.getAttribute("value") ?? "";
    return saml ? { saml, relay } : null;
};

/** The form itself, or the portal page that loads the form with a script. */
const isLoginPage = (html: string) =>
    !!parse(html).querySelector('input[name="Ecom_Password"], #theNidpContent');

const authenticate = async (user: LoginCredentials, signal: AbortSignal) => {
    const run = async <T>(step: string, action: () => Promise<T>) => {
        try {
            const result = await action();
            if (!signal.aborted) return result;
        } catch (error) {
            const reason = error instanceof Error ? withoutQueries(error.message) : "unknown";
            throw new LoginError("unavailable", `${step}: request failed (${reason})`);
        }
        throw new LoginError("cancelled", step);
    };

    await run("clear cookies", clearCookies);

    // SAS answers with a redirect to the identity provider. fetch normally follows it and
    // lands there; when the redirect page itself comes back, follow its link instead.
    let entry = await run("start", () => postIndex(ENDPOINTS.paths.login, "internet/", { signal }));
    const link = parse(entry.html).querySelector("a#redirlink")?.getAttribute("href");
    if (link) {
        const url = new URL(link, entry.url).toString();
        entry = await run("open identity provider", () => request(url, { signal }));
    }
    if (!isAt(entry, IDP_BASE_URL)) {
        throw unexpectedPage("open identity provider", "did not reach it", entry);
    }

    const answer = await run("send credentials", () =>
        request(ENDPOINTS.idp.credentials, {
            method: "POST",
            body: new URLSearchParams({
                option: "credential",
                Ecom_User_ID: toPortalUserId(user.name),
                Ecom_Password: user.password,
            }),
            signal,
        }),
    );

    // If the answer was a redirect, fetch may already have brought the SAML form.
    let assertion = getSaml(answer.html);
    if (!assertion) {
        const sso = await run("single sign-on", () => request(ENDPOINTS.idp.sso, { signal }));
        assertion = getSaml(sso.html);
        if (!assertion) {
            // Only the answer to the credentials can reject them. A login page that shows up
            // just here means the identity provider lost the session cookies. Server errors do
            // not reject anything either: a rejection signs the user out at startup.
            const healthy = answer.status < 400 && sso.status < 400;
            if (healthy && isLoginPage(answer.html)) {
                throw new LoginError("rejected", `send credentials (${describe(answer)})`);
            }
            const problem = `SAMLResponse missing, credentials answered with ${answer.status}`;
            throw unexpectedPage("single sign-on", problem, sso);
        }
    }

    const { saml, relay } = assertion;
    const accepted = await run("assertion", () =>
        request(ENDPOINTS.sas.samlAcs, {
            method: "POST",
            body: new URLSearchParams({ SAMLResponse: saml, RelayState: relay }),
            signal,
        }),
    );
    if (
        accepted.status >= 400 ||
        !isAt(accepted, SAS_MOBILE_BASE_URL) ||
        accepted.url.includes("nocookie")
    ) {
        throw unexpectedPage("assertion", "not accepted by SAS", accepted);
    }

    await run("finish", () => postIndex(ENDPOINTS.paths.login, "internet/", { signal }));
    await run("open home", () => postIndex(ENDPOINTS.paths.home, "intranet/", { signal }));
};

/**
 * There is a single cookie jar, so only one login or logout runs at a time: a new one cancels
 * the one in progress. Work whose caller already gave up never cancels anything.
 */
const runExclusive = async (
    work: (signal: AbortSignal) => Promise<unknown>,
    timeout: number,
    signal?: AbortSignal,
) => {
    if (signal?.aborted) {
        throw new StoppedError("aborted");
    }
    activeWork?.abort();
    const controller = new AbortController();
    activeWork = controller;
    sessionUser = null;
    try {
        await withDeadline(work, { timeout, signal, controller });
    } finally {
        if (activeWork === controller) activeWork = null;
    }
};

export async function logout(signal?: AbortSignal) {
    try {
        await runExclusive(
            (stop) => postIndex(ENDPOINTS.paths.logout, "intranet/", { signal: stop }),
            LOGOUT_TIMEOUT,
            signal,
        );
    } finally {
        // Even when offline, but never the cookies of a login that started meanwhile.
        if (!activeWork && !sessionUser) await clearCookies();
    }
}

/** Replaces the current SAS session. A failed login leaves no session: see `ensureSession`. */
export async function login(user: LoginCredentials, signal?: AbortSignal) {
    if (!isStudentEmail(user.name) || !user.password) {
        throw new LoginError("rejected", "invalid address or empty password");
    }
    try {
        await runExclusive((stop) => authenticate(user, stop), LOGIN_TIMEOUT, signal);
    } catch (error) {
        if (error instanceof StoppedError) {
            const kind = error.reason === "timed out" ? "unavailable" : "cancelled";
            throw new LoginError(kind, error.reason);
        }
        throw error;
    }
    sessionUser = normalizeStudentEmail(user.name);
}

/** Logs in unless the current session already belongs to this user. Tells if it was reused. */
export async function ensureSession(user: LoginCredentials, signal?: AbortSignal) {
    if (sessionUser === normalizeStudentEmail(user.name)) {
        return { reused: true };
    }
    await login(user, signal);
    return { reused: false };
}
