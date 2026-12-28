/*
 * What counts as a ULisboa account. Both rules live here so they can change together:
 * `isStudentEmail` decides what people may type, `toPortalUserId` what the portal receives.
 */

export const STUDENT_EMAIL_DOMAIN = "@edu.ulisboa.pt";

export const STUDENT_EMAIL_ERROR = `Só são aceites contas ${STUDENT_EMAIL_DOMAIN}. Escreve o teu email completo.`;

export function normalizeStudentEmail(value: string) {
    return value.trim().toLowerCase();
}

/** Subdomains such as @tecnico.ulisboa.pt are not accepted. */
export function isStudentEmail(value: string) {
    const email = normalizeStudentEmail(value);
    const user = email.slice(0, -STUDENT_EMAIL_DOMAIN.length);
    return email.endsWith(STUDENT_EMAIL_DOMAIN) && /^[^\s@]+$/.test(user);
}

/**
 * Value of the portal's `Ecom_User_ID` field: only the part before the @. The portal's own form
 * shows the domain in a separate selector that it never submits.
 */
export function toPortalUserId(email: string) {
    return normalizeStudentEmail(email).split("@")[0];
}
