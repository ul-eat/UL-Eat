import { Buffer } from "buffer";
import { parse } from "node-html-parser";

import { withDeadline } from "@/utils/deadline";

import { ensureSession, login, logout, type LoginCredentials } from "./auth";
import { ENDPOINTS } from "./config";
import { postIndex } from "./http";

const QR_TIMEOUT = 20000;

const fetchQrImage = async (signal: AbortSignal) => {
    const { home, qrRequest, qrResult } = ENDPOINTS.paths;
    await postIndex(home, "intranet/", { lang: "pt", signal });
    await postIndex(qrRequest, "intranet/", { signal });
    await postIndex(qrRequest, "intranet/", { action: "gerar", signal });

    const result = await postIndex(qrResult, "intranet/", { signal });
    const imgPath = parse(result.html).querySelector("img")?.getAttribute("src");
    if (!imgPath) {
        throw new Error(`QR image not found on result page (status ${result.status})`);
    }

    const imgUrl = `${ENDPOINTS.sas.baseUrl}/${encodeURI(imgPath.slice(3))}`;
    const response = await fetch(imgUrl, { credentials: "include", signal });
    if (!response.ok) {
        throw new Error(`QR image request failed (status ${response.status})`);
    }
    const image = Buffer.from(await response.arrayBuffer()).toString("base64");
    return `data:image/png;base64,${image}`;
};

const generate = (signal?: AbortSignal) =>
    withDeadline(fetchQrImage, { timeout: QR_TIMEOUT, signal });

export type QrCodeOptions = {
    /** Starts a new session first, which SAS needs to issue another code. */
    renew?: boolean;
    signal?: AbortSignal;
};

/** Returns the student QR code as a data URI, logging in when there is no session. */
export async function getQrCode(user: LoginCredentials, { renew, signal }: QrCodeOptions = {}) {
    if (renew) {
        // A failed logout is no reason to stop: login() starts from a clean session anyway.
        await logout(signal).catch(() => {});
        await login(user, signal);
        return generate(signal);
    }

    const { reused } = await ensureSession(user, signal);
    try {
        return await generate(signal);
    } catch (error) {
        if (!reused || signal?.aborted) {
            throw error;
        }
        // The server may have ended a session that the app still remembers.
        await login(user, signal);
        return generate(signal);
    }
}
