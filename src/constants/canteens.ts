export type OpeningHours = {
    open: string;
    close: string;
};

export type PaymentMethod = "qr" | "card";

export type CanteenInfo = {
    id: string;
    area?: string;
    location: { latitude: number; longitude: number };
    prices: { student: number; regular: number };
    hours: { lunch: OpeningHours; dinner: OpeningHours | null; saturday?: OpeningHours };
    paymentMethods?: PaymentMethod[];
    active: boolean;
};

export const Canteens: CanteenInfo[] = [
    {
        id: "Cantina Velha",
        area: "Linha",
        location: { latitude: 38.751429, longitude: -9.159682 },
        prices: { student: 3.1, regular: 5.5 },
        hours: {
            lunch: { open: "12:00", close: "15:00" },
            dinner: { open: "18:00", close: "20:40" },
        },
        // Runs on a different system that does not use the student QR code.
        paymentMethods: [],
        active: true,
    },
    {
        id: "Cantina Velha",
        area: "Macrobiótica",
        location: { latitude: 38.751429, longitude: -9.159682 },
        prices: { student: 3.1, regular: 5.5 },
        hours: {
            lunch: { open: "12:00", close: "15:00" },
            dinner: { open: "18:00", close: "20:40" },
        },
        paymentMethods: [],
        active: true,
    },
    {
        id: "Cantina Velha",
        area: "Snack Bar",
        location: { latitude: 38.751429, longitude: -9.159682 },
        prices: { student: 3.1, regular: 5.5 },
        hours: {
            lunch: { open: "12:00", close: "15:00" },
            dinner: { open: "18:00", close: "20:40" },
        },
        paymentMethods: [],
        active: true,
    },
    {
        id: "TTC",
        location: { latitude: 38.748167, longitude: -9.156386 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "12:00", close: "15:00" }, dinner: null },
        active: true,
    },
    {
        id: "Belas Artes",
        location: { latitude: 38.708889, longitude: -9.140333 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "12:00", close: "15:00" }, dinner: null },
        active: true,
    },
    {
        id: "Motricidade Humana",
        location: { latitude: 38.705463, longitude: -9.251344 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "12:00", close: "15:00" }, dinner: null },
        active: true,
    },
    {
        id: "Agronomia",
        location: { latitude: 38.7076, longitude: -9.1823 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "12:00", close: "15:00" }, dinner: null },
        active: true,
    },
    {
        id: "Economia e Gestão",
        location: { latitude: 38.710635, longitude: -9.15464 },
        prices: { student: 3.1, regular: 5.5 },
        hours: {
            lunch: { open: "12:00", close: "15:00" },
            dinner: { open: "18:00", close: "20:30" },
        },
        active: true,
    },
    {
        id: "Técnico - Alameda",
        location: { latitude: 38.7368, longitude: -9.1367 },
        prices: { student: 3.1, regular: 5.5 },
        hours: {
            lunch: { open: "11:30", close: "15:00" },
            dinner: { open: "18:30", close: "20:30" },
            saturday: { open: "12:00", close: "15:00" },
        },
        paymentMethods: ["qr"],
        active: true,
    },
    {
        id: "Campus da Ajuda",
        location: { latitude: 38.711971, longitude: -9.194548 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "12:00", close: "15:00" }, dinner: null },
        active: true,
    },
    {
        id: "Técnico - Oeiras",
        location: { latitude: 38.737304, longitude: -9.303169 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "11:30", close: "15:00" }, dinner: null },
        active: true,
    },
    {
        id: "Escola Superior de Enfermagem",
        location: { latitude: 38.750051, longitude: -9.161559 },
        prices: { student: 3.1, regular: 5.5 },
        hours: { lunch: { open: "12:00", close: "15:00" }, dinner: null },
        active: true,
    },
];
