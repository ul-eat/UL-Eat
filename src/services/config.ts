export const SAS_MOBILE_BASE_URL = "https://mobile.sas.ulisboa.pt";
export const SAS_BASE_URL = "https://sas.ulisboa.pt";
export const IDP_BASE_URL = "https://id.ulisboa.pt";

export const ENDPOINTS = {
    sas: {
        baseUrl: SAS_MOBILE_BASE_URL,
        index: `${SAS_MOBILE_BASE_URL}/index.php`,
        samlAcs: `${SAS_MOBILE_BASE_URL}/simplesaml/module.php/saml/sp/saml2-acs.php/AM-Mobile`,
    },
    idp: {
        credentials: `${IDP_BASE_URL}/nidp/saml2/sso?sid=0&sid=0`,
        sso: `${IDP_BASE_URL}/nidp/saml2/sso?sid=0`,
    },
    account: {
        createAccount: "https://utilizador.ulisboa.pt/UlisboaUsers",
        recoverPassword: "https://utilizador.ulisboa.pt/UlisboaUsers/reset/forgotPassword",
    },
    paths: {
        login: "internet/login.php",
        logout: "internet/logout.php",
        home: "intranet/home.php",
        qrRequest: "intranet/user_qrcode_request.php",
        qrResult: "intranet/user_qrcode_result.php",
    },
    menu: {
        page: `${SAS_BASE_URL}/ementas`,
    },
} as const;
