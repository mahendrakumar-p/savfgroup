"use client";

import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

/**
 * Barcode Display Component
 * Renders an EAN-13 barcode using JsBarcode on an SVG element.
 */
export default function BarcodeDisplay({ 
  value, 
  format = "EAN13",
  width = 2,
  height = 60,
  fontSize = 14,
  displayValue = true,
  className = ""
}) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format,
          width,
          height,
          displayValue,
          fontSize,
          margin: 10,
          background: "transparent",
        });
      } catch (error) {
        console.error("JsBarcode error:", error);
      }
    }
  }, [value, format, width, height, fontSize, displayValue]);

  if (!value) {
    return <div className="h-20 w-40 flex items-center justify-center bg-gray-100 rounded text-gray-400 text-xs italic">No Barcode</div>;
  }

  return (
    <div className={`flex flex-col items-center justify-center p-2 bg-white rounded-lg border border-gray-100 shadow-sm ${className}`}>
      <svg ref={svgRef}></svg>
    </div>
  );
}
