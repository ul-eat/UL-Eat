import type { MapCanteen } from "./map-canteens";

const EARTH_CIRCUMFERENCE = 40_075_017;
const METERS_PER_DEGREE = EARTH_CIRCUMFERENCE / 360;
const TILE_SIZE = 512;
const LATITUDE_SCALE = Math.cos((38.72 * Math.PI) / 180);

const MIN_WIDTH = 52;
const LABEL_CHARACTER_WIDTH = 6.4;
const LABEL_PADDING = 12;
const MARKER_HEIGHT = 74;

function markerWidth({ label }: MapCanteen) {
    return Math.max(MIN_WIDTH, label.length * LABEL_CHARACTER_WIDTH + LABEL_PADDING);
}

function overlaps(a: MapCanteen, b: MapCanteen, metersPerPoint: number) {
    const dx =
        Math.abs(a.location.longitude - b.location.longitude) * METERS_PER_DEGREE * LATITUDE_SCALE;
    const dy = Math.abs(a.location.latitude - b.location.latitude) * METERS_PER_DEGREE;
    return (
        dx / metersPerPoint < (markerWidth(a) + markerWidth(b)) / 2 &&
        dy / metersPerPoint < MARKER_HEIGHT
    );
}

/** Zoom at which `degrees` of longitude span `points` on screen. */
export function zoomForSpan(degrees: number, points: number) {
    return Math.log2((360 * points) / (degrees * TILE_SIZE));
}

/** Groups the canteens whose markers would cover each other at this zoom. */
export function clusterCanteens(canteens: MapCanteen[], zoom: number): MapCanteen[][] {
    const metersPerPoint = (EARTH_CIRCUMFERENCE * LATITUDE_SCALE) / (TILE_SIZE * 2 ** zoom);
    const clusters: MapCanteen[][] = [];

    for (const canteen of canteens) {
        const touching = clusters.filter((cluster) =>
            cluster.some((item) => overlaps(item, canteen, metersPerPoint)),
        );
        for (const cluster of touching) {
            clusters.splice(clusters.indexOf(cluster), 1);
        }
        clusters.push([...touching.flat(), canteen]);
    }

    return clusters;
}
