import type { ImageProps } from "expo-image";

import { Canteens, type CanteenInfo } from "@/constants/canteens";

export type MapCanteen = Pick<CanteenInfo, "id" | "location"> & {
    label: string;
    logo?: ImageProps["source"];
};

const ULISBOA_LOGO = require("@/assets/images/logos/ulisboa.png");
const TECNICO_LOGO = require("@/assets/images/logos/tecnico.png");

const MARKERS: Record<string, Pick<MapCanteen, "label" | "logo">> = {
    "Cantina Velha": { label: "Cantina Velha", logo: ULISBOA_LOGO },
    TTC: { label: "TTC", logo: ULISBOA_LOGO },
    "Belas Artes": {
        label: "Belas-Artes",
        logo: require("@/assets/images/logos/belas-artes.png"),
    },
    "Motricidade Humana": {
        label: "FMH",
        logo: require("@/assets/images/logos/motricidade-humana.png"),
    },
    Agronomia: {
        label: "Agronomia",
        logo: require("@/assets/images/logos/agronomia.png"),
    },
    "Economia e Gestão": {
        label: "ISEG",
        logo: require("@/assets/images/logos/iseg.png"),
    },
    "Técnico - Alameda": { label: "Técnico", logo: TECNICO_LOGO },
    "Campus da Ajuda": { label: "Ajuda", logo: ULISBOA_LOGO },
    "Técnico - Oeiras": { label: "Técnico Oeiras", logo: TECNICO_LOGO },
    "Escola Superior de Enfermagem": {
        label: "Enfermagem",
        logo: require("@/assets/images/logos/enfermagem.png"),
    },
};

/** One entry per canteen id: areas such as "Linha" and "Snack Bar" share a marker. */
export const MapCanteens: MapCanteen[] = Canteens.filter(
    (canteen, index) =>
        canteen.active && Canteens.findIndex((item) => item.id === canteen.id) === index,
).map(({ id, location }) => ({ id, location, ...(MARKERS[id] ?? { label: id }) }));
