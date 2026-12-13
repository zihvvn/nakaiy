// Historical averages for northern Maldives, ordered by each period's start date.
// https://v2.meteorology.gov.mv/content/awareness/nakaiy
// Columns: daytime high (°C), nighttime low (°C), rainfall (mm),
// wind (mph), daily sunshine (hours), cloud cover (eighths).
const averages: Record<number, readonly [number, number | null, number, number | string, number | string, number]> = {
	106: [31, 24.8, 16, 6, 8, 3],
	119: [31.1, 24.6, 18, 6, 9, 4],
	201: [31.3, 24.6, 14, '<6', 9, 3],
	214: [31.6, 24.8, 12, '<6', 10, 3],
	227: [32, 25.2, 26, 6, 9, 3],
	312: [32.3, 25.8, 17, 5, 9, 3],
	326: [32.7, 26.5, 17, 5, 9, 3],
	408: [32.8, 26.7, 24, 5, 9, 4],
	422: [32.8, 27, 48, 7, 8, 5],
	506: [32.4, 26.8, 97, 9, 7, 5],
	// The published nighttime value for Roanu is 65 °C. Leave it unavailable.
	520: [31.7, null, 134, '>10', 5, 6],
	603: [31.3, 25.9, 99, 11, 6, 6],
	617: [31.3, 26, 91, 11, 6, 6],
	701: [31.1, 25.6, 113, '>11', '<6', 6],
	715: [30.8, 25.5, 119, 11, 6, 6],
	729: [31, 25.8, 69, 10, 7, 6],
	811: [30.9, 25.5, 106, 10, 7, 6],
	824: [30.8, 25.4, 94, 10, 6, 6],
	907: [30.9, 25.5, 79, 9, 7, 5],
	921: [30.9, 25.4, 99, 9, 8, 5],
	1004: [31, 25.5, 78, '<9', 8, 5],
	1018: [30.9, 25.1, 114, 7, 7, 5],
	1101: [31, 25.1, 56, '<6', 7, 5],
	1114: [31, 24.7, 80, 5, 8, 5],
	1127: [31, 25, 54, 6, 7, 5],
	1210: [30.9, 24.8, 55, 6, 7, 5],
	1223: [30.8, 24.6, 34, 6, 8, 4],
};

export function getClimate(start: number) {
	const date = new Date(start);
	const [high, low, rain, wind, sun, cloud] = averages[(date.getUTCMonth() + 1) * 100 + date.getUTCDate()];
	return { high, low, rain, wind, sun, cloud };
}
