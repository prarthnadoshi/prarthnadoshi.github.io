const names = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];

/** A count as a word with a capital, so that a sentence about the number of projects is never out of date. */
export const inWords = (n: number) => names[n] ?? String(n);
