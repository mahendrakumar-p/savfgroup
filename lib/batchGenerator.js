import { format } from "date-fns";

/**
 * Generates a batch number based on product code and date.
 * Format: [ProductCode][DDMMYY]
 * @param {string} productCode - The code of the product (e.g., "SBI")
 * @param {Date} mfgDate - The manufacturing date
 * @returns {string} - Generated batch number
 */
export function generateBatchNumber(productCode, mfgDate = new Date()) {
  const dateStr = format(mfgDate, "ddMMyy");
  return `${productCode}${dateStr}`.toUpperCase();
}

/**
 * Utility to generate a product code from brand and product names.
 * Example: Sri Balaji Gold Idly Rawa -> SBGIR -> SBI (Shortened)
 * Or just take first letters.
 */
export function generateProductCode(brandName, productName) {
  const brandInitials = brandName
    .split(/\s+/)
    .map(word => word[0])
    .join("");
  const productInitials = productName
    .split(/\s+/)
    .map(word => word[0])
    .join("");
  
  return (brandInitials + productInitials).substring(0, 5).toUpperCase();
}
