/**
 * EAN-13 Barcode Generator Utility
 * Standard EAN-13 logic with Check Digit calculation.
 */

/**
 * Calculates the EAN-13 check digit for a 12-digit number string.
 * @param {string} number - 12 digit number string
 * @returns {number} - The check digit (0-9)
 */
export function calculateCheckDigit(number) {
  if (number.length !== 12) {
    throw new Error("Number must be 12 digits long to calculate EAN-13 check digit");
  }

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(number[i], 10);
    // Even positions (2nd, 4th...) are multiplied by 3 (index 1, 3, 5...)
    // Odd positions (1st, 3rd...) are multiplied by 1 (index 0, 2, 4...)
    if (i % 2 === 1) {
      sum += digit * 3;
    } else {
      sum += digit;
    }
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit;
}

/**
 * Generates a full EAN-13 barcode string from a prefix and a counter.
 * @param {string} prefix - The 7-digit company prefix (e.g., "8909001")
 * @param {number|string} counter - The 5-digit product counter (e.g., 1 or "00001")
 * @returns {string} - Full 13-digit EAN-13 code
 */
export function generateEAN13(prefix, counter) {
  const counterStr = String(counter).padStart(5, '0');
  const base = prefix + counterStr;
  const checkDigit = calculateCheckDigit(base);
  return base + checkDigit;
}
