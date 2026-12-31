// Smaller units of a bhori rate, rounded to the paisa: 1 bhori = 16 ana = 96 roti = 960 points.
export const UNIT_PARTS = [['ana', 16], ['roti', 96], ['point', 960]];
export const unitRate = (ratePerBhori, parts) => Math.round(Math.round(ratePerBhori * 100) / parts) / 100;
// For purchases saved before rates were entered per bhori.
export const bhoriFromGram = (ratePerGram) => Math.round((Math.round(ratePerGram * 100) * 11664) / 1000) / 100;
