"use client";

import { useState, useEffect } from "react";
import { 
  Barcode, 
  Search, 
  Printer, 
  Download,
  ExternalLink,
  ChevronRight,
  RefreshCcw,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import BarcodeDisplay from "@/components/BarcodeDisplay";
import { supabase } from "@/lib/supabase";

export default function BarcodesPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await supabase.from('products').select('*').order('product_name');
    setProducts(data || []);
    setLoading(false);
  };

  const filtered = products.filter(p => 
    p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.ean_code.includes(searchTerm)
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Barcode Management</h1>
          <p className="text-gray-500 text-sm">Download images or print labels for all your system-generated barcodes.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-savf-primary/5 text-savf-primary rounded-lg text-sm font-bold">
           <Barcode size={18} />
           {products.length} Barcodes Generated
        </div>
      </div>

      <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-1 items-center gap-2 pl-3 text-gray-400">
          <Search size={20} />
          <input 
            type="text" 
            placeholder="Search barcode number or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-transparent py-2 text-sm text-gray-900 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-gray-400">
            <RefreshCcw className="animate-spin mx-auto mb-4" size={32} />
            Loading barcode database...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-20 text-center text-gray-400 font-medium">
            No barcodes found matching your search.
          </div>
        ) : (
          filtered.map((product) => (
            <div key={product.id} className="group rounded-2xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-savf-primary/20 transition-all duration-300">
               <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 truncate pr-2">{product.product_name}</h3>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">{product.brand_name} • {product.weight}</p>
                  </div>
                  <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-400 group-hover:bg-savf-primary/10 group-hover:text-savf-primary transition-colors">
                    <Barcode size={18} />
                  </div>
               </div>

               <div className="flex flex-col items-center bg-gray-50 rounded-xl p-4 mb-6 border border-dashed border-gray-200 group-hover:border-savf-primary/20 group-hover:bg-white transition-all">
                  <BarcodeDisplay 
                    value={product.ean_code} 
                    height={60} 
                    width={1.6} 
                    fontSize={12} 
                    className="border-none shadow-none bg-transparent"
                  />
                  <span className="mt-2 text-sm font-mono font-bold text-gray-900 tracking-wider">
                    {product.ean_code}
                  </span>
               </div>

               <div className="grid grid-cols-2 gap-3">
                  <Link 
                    href={`/print?id=${product.id}&qty=50`}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-savf-primary text-[11px] font-bold text-white shadow-lg shadow-savf-primary/20 hover:bg-savf-primary-dark transition-all"
                  >
                    <Printer size={14} /> Print Labels
                  </Link>
                  <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-[11px] font-bold text-gray-600 hover:bg-gray-50 transition-all">
                    <Download size={14} /> Download
                  </button>
               </div>
               
               <Link href="/scan" className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-savf-primary transition-colors">
                  View full details <ArrowRight size={12} />
               </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
