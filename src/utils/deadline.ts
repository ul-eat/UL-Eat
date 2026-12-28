export type StopReason = "aborted" | "timed out";

export class StoppedError extends Error {
    readonly reason: StopReason;

    constructor(reason: StopReason) {
        super(reason);
        this.name = "StoppedError";
        this.reason = reason;
    }
}

export type DeadlineOptions = {
    timeout: number;
    /** Lets the caller cancel the work. */
    signal?: AbortSignal;
    /** Pass one to be able to cancel the work from elsewhere too. */
    controller?: AbortController;
};

/**
 * Runs `work` until it ends, time runs out or it is cancelled. The last two reject at once
 * with a `StoppedError`, even if the work ignores the signal it is given.
 */
export async function withDeadline<T>(
    work: (signal: AbortSignal) => Promise<T>,
    { timeout, signal, controller = new AbortController() }: DeadlineOptions,
): Promise<T> {
    if (signal?.aborted) {
        throw new StoppedError("aborted");
    }

    let timedOut = false;
    const stopped = new Promise<never>((_, reject) => {
        controller.signal.addEventListener("abort", () =>
            reject(new StoppedError(timedOut ? "timed out" : "aborted")),
        );
    });
    const cancel = () => controller.abort();
    signal?.addEventListener("abort", cancel);
    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeout);

    try {
        return await Promise.race([stopped, work(controller.signal)]);
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", cancel);
    }
}
