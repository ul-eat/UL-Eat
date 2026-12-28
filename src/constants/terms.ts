export type TermsSection = {
    title: string;
    text: string;
    links?: { label: string; url: string }[];
};

/** Change this date whenever the text changes. */
export const TERMS_UPDATED = "27 de dezembro de 2026";

export const Terms: TermsSection[] = [
    {
        title: "Utilização",
        text: "A UL Eat mostra as cantinas dos Serviços de Ação Social da Universidade de Lisboa (SAS), com ementas, horários, preços e direções, e gera o código QR de estudante. Ao usá-la, aceitas estes termos.",
    },
    {
        title: "Projeto independente",
        text: "A UL Eat é um projeto independente. Não é uma app oficial dos SAS nem da Universidade de Lisboa, e não é gerida nem aprovada por eles.",
    },
    {
        title: "Conta de estudante",
        text: "Usa apenas a tua própria conta ULisboa. O código QR identifica-te como estudante: não o partilhes com outras pessoas.",
    },
    {
        title: "Os teus dados",
        text: "O teu email e a tua palavra-passe são guardados localmente, no armazenamento seguro do teu telemóvel, e comunicados unicamente aos serviços dos SAS e de autenticação da ULisboa. Não são enviados para servidores externos. Quando terminas a sessão, são apagados do telemóvel. Se usares a app como convidado, não te pedimos dados pessoais.",
    },
    {
        title: "Serviços externos",
        text: "Para funcionar, a app liga-se aos sites da ULisboa e dos SAS e ao OpenFreeMap, que fornece o mapa. As direções abrem no Google Maps ou no Mapas da Apple. Cada serviço tem as suas próprias condições.",
    },
    {
        title: "Ementas, horários e preços",
        text: "Podem mudar sem aviso, e em feriados ou encerramentos especiais podem não estar certos. Sem ligação à internet, a app mostra a última ementa guardada. Em caso de dúvida, confirma no site dos SAS.",
        links: [{ label: "sas.ulisboa.pt", url: "https://www.sas.ulisboa.pt" }],
    },
    {
        title: "Logótipos",
        text: "Todos os nomes e logótipos pertencem às respetivas instituições e são usados apenas para identificar as cantinas no mapa, sem indicar qualquer ligação ou apoio. Se representas uma instituição e queres que o logótipo seja alterado ou retirado, contacta-nos. O logótipo do Técnico, do Instituto Superior Técnico, tem licença CC BY 4.0.",
        links: [
            { label: "Licença CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
        ],
    },
    {
        title: "Mapa",
        text: "Mapa do OpenFreeMap, com dados do OpenMapTiles e do OpenStreetMap.",
    },
    {
        title: "Contacto",
        text: "Para dúvidas, problemas ou sugestões, escreve-nos:",
        links: [
            {
                label: "david.pitt.moradi@tecnico.ulisboa.pt",
                url: "mailto:david.pitt.moradi@tecnico.ulisboa.pt",
            },
            {
                label: "joao.barros.salgueiro@tecnico.ulisboa.pt",
                url: "mailto:joao.barros.salgueiro@tecnico.ulisboa.pt",
            },
        ],
    },
];
