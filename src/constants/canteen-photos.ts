import type { ImageProps } from "expo-image";

export type CanteenPhoto = {
    name: string;
    source: ImageProps["source"];
};

const LOWERCASE_WORDS = new Set(["a", "e", "o", "da", "de", "do", "das", "dos"]);

function toName(fileKey: string) {
    const words = fileKey
        .replace(/^.*\//, "")
        .replace(/\.[^.]+$/, "")
        .split(/[-_\s]+/)
        .filter(Boolean);

    return words
        .map((word, index) =>
            index > 0 && LOWERCASE_WORDS.has(word.toLowerCase())
                ? word.toLowerCase()
                : word.charAt(0).toUpperCase() + word.slice(1),
        )
        .join(" ");
}

const photos = require.context("../../assets/images/cantinas", false, /\.(jpe?g|png|webp)$/i);

export const CanteenPhotos: CanteenPhoto[] = photos.keys().map((key) => ({
    name: toName(key),
    source: photos(key),
}));
