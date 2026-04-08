"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Printer, ArrowLeft, RefreshCcw } from "lucide-react";
import Link from "next/link";
import BarcodeDisplay from "@/components/BarcodeDisplay";
import { supabase } from "@/lib/supabase";

function PrintPageContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("id");
  const quantity = parseInt(searchParams.get("qty")) || 1;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('products')
        .select('*, batches(*)')
        .eq('id', productId)
        .single();
      setProduct(data);
    } catch (err) {
      console.error("Error fetching product for print:", err);
    } finally {
      setLoading(false);
    }
  };

  const labels = Array.from({ length: quantity });

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-savf-bg">
        <div className="text-center">
          <RefreshCcw className="animate-spin mx-auto mb-4 text-savf-primary" size={40} />
          <p className="text-gray-500 font-medium tracking-tight">Preparing labels for print...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-savf-bg space-y-4">
        <p className="text-gray-500">Product not found.</p>
        <Link href="/products" className="text-savf-primary font-bold">Back to Products</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8 print:p-0 print:bg-white">
      {/* Header (Hidden on Print) */}
      <div className="max-w-4xl mx-auto mb-8 flex items-center justify-between print:hidden">
        <Link href="/products" className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-savf-primary">
          <ArrowLeft size={16} /> Back to Products
        </Link>
        <div className="flex items-center gap-4">
          <p className="text-sm font-medium text-gray-500">
            Total Labels: <span className="text-gray-900 font-bold">{quantity}</span>
          </p>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-xl bg-savf-primary px-6 py-3 text-sm font-bold text-white shadow-xl hover:bg-savf-primary-dark transition-all"
          >
            <Printer size={18} /> Print Now
          </button>
        </div>
      </div>

      {/* Label Grid */}
      <div className="max-w-4xl mx-auto flex flex-wrap gap-4 justify-center print:block print:max-w-none">
        {labels.map((_, idx) => (
          <div 
            key={idx} 
            className="label-container bg-white shadow-sm border border-gray-100 flex flex-col items-center justify-between overflow-hidden"
            style={{ width: '50mm', height: '25mm', padding: '1mm' }}
          >
            <div className="text-center">
              <p className="text-[7px] font-bold text-black leading-tight truncate w-full px-1">
                {product.brand_name} {product.product_name}
              </p>
              <p className="text-[6px] text-gray-600 font-bold uppercase tracking-tighter">
                Weight: {product.weight} • MRP: ₹{product.price}
              </p>
            </div>
            
            <div className="flex-1 flex items-center justify-center w-full">
               <BarcodeDisplay 
                  value={product.ean_code} 
                  height={35} 
                  width={1.2} 
                  fontSize={8} 
                  displayValue={true}
                  className="border-none shadow-none p-0 scale-75"
               />
            </div>

            <div className="w-full flex justify-between px-2 text-[5px] font-bold text-black border-t border-gray-100 pt-0.5">
               <span>BATCH: {product.batches?.[0]?.batch_number || "PENDING"}</span>
               <span>MFG: {product.batches?.[0]?.mfg_date || "---"}</span>
            </div>
          </div>
        ))}
      </div>

      <style jsx global>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
            background: white;
          }
          .label-container {
            break-inside: avoid;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
            float: left;
            box-sizing: border-box;
          }
        }
      `}</style>
    </div>
  );
}

export default function PrintPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-savf-bg">
        <RefreshCcw className="animate-spin text-savf-primary" size={40} />
      </div>
    }>
      <PrintPageContent />
    </Suspense>
  );
}
