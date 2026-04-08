"use client";

import { useState } from "react";
import { 
  Scan, 
  Search, 
  Package, 
  ArrowRight, 
  Printer, 
  Layers, 
  AlertCircle,
  RefreshCcw,
  History
} from "lucide-react";
import BarcodeDisplay from "@/components/BarcodeDisplay";
import { supabase } from "@/lib/supabase";

export default function ScanPage() {
  const [ean, setEan] = useState("");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!ean) return;

    setLoading(true);
    setError(null);
    setProduct(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*, batches(*)')
        .eq('ean_code', ean)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          setError("Barcode not found in system.");
        } else {
          throw fetchError;
        }
      } else {
        setProduct(data);
      }
    } catch (err) {
      console.error("Scan error:", err);
      setError("An error occurred while searching for the barcode.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Scan Barcode</h1>
        <p className="text-gray-500">Scan a physical barcode or enter the EAN number manually to lookup product details.</p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto">
        <form onSubmit={handleScan} className="flex gap-2 p-2 bg-white rounded-2xl shadow-xl border border-gray-100 transition-all focus-within:ring-4 focus-within:ring-savf-primary/10">
          <div className="flex flex-1 items-center gap-3 px-4 text-gray-400">
            <Scan size={24} />
            <input 
              type="text" 
              placeholder="Scan or enter barcode number..."
              value={ean}
              onChange={(e) => setEan(e.target.value)}
              className="flex-1 bg-transparent text-lg font-mono text-gray-900 outline-none placeholder:text-gray-400 placeholder:font-sans"
              autoFocus
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="flex items-center justify-center h-14 w-14 rounded-xl bg-savf-primary text-white shadow-lg hover:bg-savf-primary-dark transition-all"
          >
            {loading ? <RefreshCcw size={24} className="animate-spin" /> : <Search size={24} />}
          </button>
        </form>
      </div>

      {/* Results Section */}
      <div className="mt-12">
        {loading ? (
           <div className="flex flex-col items-center justify-center p-12 text-gray-400">
             <RefreshCcw className="animate-spin mb-4" size={40} />
             <p className="text-lg font-medium">Searching database...</p>
           </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
             <div className="h-20 w-20 flex items-center justify-center rounded-full bg-red-50 text-red-500">
               <AlertCircle size={40} />
             </div>
             <div>
               <h3 className="text-xl font-bold text-gray-900">{error}</h3>
               <p className="text-gray-500">Please check the number and try again.</p>
             </div>
             <button onClick={() => setEan("")} className="text-savf-primary font-bold hover:underline">Clear Search</button>
          </div>
        ) : product ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Product Info Card */}
            <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100 space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Product Details</h3>
                  <h2 className="text-2xl font-bold text-gray-900">{product.product_name}</h2>
                  <p className="text-gray-500">{product.brand_name}</p>
                </div>
                <div className="px-3 py-1 rounded-full bg-savf-primary/10 text-savf-primary text-xs font-bold">
                  {product.weight}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">MRP Price</p>
                  <p className="text-xl font-bold text-gray-900">₹{product.price}</p>
                </div>
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Product Code</p>
                  <p className="text-xl font-mono font-bold text-gray-900">{product.product_code}</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-100">
                 <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Total Batches</span>
                    <span className="font-bold text-gray-900">{product.batches?.length || 0}</span>
                 </div>
                 <div className="flex items-center justify-between font-mono text-sm">
                    <span className="text-gray-500">EAN Code</span>
                    <span className="font-bold text-savf-primary">{product.ean_code}</span>
                 </div>
              </div>

              <div className="flex gap-4">
                <button className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-savf-primary py-3 text-sm font-bold text-white shadow-lg hover:bg-savf-primary-dark transition-all">
                  <Printer size={18} />
                  Print Label
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all">
                  <History size={18} />
                  Batch History
                </button>
              </div>
            </div>

            {/* Barcode Visualization */}
            <div className="flex flex-col gap-8">
              <div className="flex-1 rounded-2xl bg-white p-8 shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                <BarcodeDisplay 
                  value={product.ean_code} 
                  height={120} 
                  width={3} 
                  fontSize={18} 
                  className="border-none shadow-none"
                />
                <button className="mt-6 flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-savf-primary transition-colors">
                  <ArrowRight size={14} /> Download Image (PNG)
                </button>
              </div>

              <div className="rounded-2xl bg-savf-sidebar p-6 text-white shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <Layers size={20} className="text-savf-secondary" />
                  <h3 className="font-bold">Latest Batch</h3>
                </div>
                {product.batches && product.batches.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-2xl font-mono font-bold text-savf-secondary">{product.batches[0].batch_number}</p>
                    <div className="flex justify-between text-xs text-white/60">
                      <span>MFG: {product.batches[0].mfg_date}</span>
                      <span>EXP: {product.batches[0].exp_date}</span>
                    </div>
                  </div>
                ) : (
                  <div className="py-2">
                    <p className="text-sm text-white/50 italic font-medium mb-3">No batches generated yet.</p>
                    <button className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition-all">
                      Generate First Batch
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-20 text-gray-300">
             <Scan size={80} className="mb-4 opacity-20" />
             <p className="text-lg font-medium text-gray-400">Ready to Scan...</p>
          </div>
        )}
      </div>
    </div>
  );
}
