"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  FileBox, 
  Trash2, 
  Plus, 
  Save, 
  RefreshCcw, 
  CheckCircle2, 
  AlertCircle,
  ClipboardText,
  Barcode
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { generateEAN13 } from "@/lib/eanGenerator";
import { generateProductCode } from "@/lib/batchGenerator";

export default function BulkImportPage() {
  const router = useRouter();
  const [inputText, setInputText] = useState("");
  const [parsedProducts, setParsedProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [success, setSuccess] = useState(false);

  const BRANDS = ["Sri Balaji Gold", "NTR Gold", "Tiger Gold"];

  const parseText = () => {
    setLoading(true);
    const lines = inputText.split("\n").map(l => l.trim()).filter(l => l !== "");
    const products = [];
    let currentBrand = BRANDS[0];

    lines.forEach(line => {
      // Check if line is just a brand name
      if (BRANDS.some(b => b.toLowerCase() === line.toLowerCase())) {
        currentBrand = BRANDS.find(b => b.toLowerCase() === line.toLowerCase());
        return;
      }

      // Match pattern like: Idly Rawa 500g — ₹35
      // Regex: ^(.+)\s(\d+(?:g|kg))\s*—\s*₹?(\d+)$
      const match = line.match(/^(.+)\s(\d+(?:g|kg))\s*—\s*₹?(\d+)$/i);
      
      if (match) {
        const [_, name, weight, price] = match;
        products.push({
          brand_name: currentBrand,
          product_name: name.trim(),
          weight: weight.trim(),
          price: parseInt(price),
          description: `Bulk imported ${name.trim()}`,
          product_code: generateProductCode(currentBrand, name.trim()),
          // Temporary placeholder for EAN, will be generated properly during insert or preview
          ean_code: "" 
        });
      }
    });

    setParsedProducts(products);
    setLoading(false);
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      // 1. Fetch current max sequence to ensure unique EANs
      const { data: lastProducts } = await supabase
        .from('products')
        .select('ean_code')
        .order('ean_code', { ascending: false })
        .limit(1);

      let nextSequence = 1;
      const prefix = process.env.NEXT_PUBLIC_COMPANY_PREFIX || "8909001";
      if (lastProducts && lastProducts.length > 0) {
        const lastEan = lastProducts[0].ean_code;
        const sequenceStr = lastEan.substring(prefix.length, prefix.length + 5);
        nextSequence = parseInt(sequenceStr) + 1;
      }

      // 2. Assign EANs to products
      const productsToInsert = parsedProducts.map((p, index) => {
        const sequence = nextSequence + index;
        return {
          ...p,
          ean_code: generateEAN13(prefix, sequence)
        };
      });

      // 3. Batch insert
      const { error } = await supabase
        .from('products')
        .insert(productsToInsert);

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        router.push("/products");
      }, 2000);

    } catch (err) {
      console.error("Bulk Import Error:", err);
      alert("Import failed: " + err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 leading-tight">Bulk Product Import</h1>
        <p className="text-gray-500 text-sm">Paste your product list here to instantly generate barcodes and add them to your inventory.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <FileBox size={18} className="text-savf-primary" /> Paste Product List
              </h2>
              <button 
                onClick={() => setInputText("")}
                className="text-xs text-red-500 hover:underline font-medium"
              >
                Clear All
              </button>
            </div>
            
            <textarea 
              className="w-full h-80 rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm outline-none focus:ring-4 focus:ring-savf-primary/10 transition-all resize-none"
              placeholder="Sri Balaji Gold&#10;Idly Rawa 500g — ₹35&#10;Idly Rawa 1kg — ₹70&#10;..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            ></textarea>

            <button 
              onClick={parseText}
              disabled={!inputText.trim() || loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-savf-primary py-4 text-sm font-bold text-white shadow-lg hover:bg-savf-primary-dark transition-all disabled:opacity-50"
            >
              {loading ? <RefreshCcw className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
              Parse & Preview List
            </button>
          </div>

          <div className="rounded-xl bg-blue-50 p-6 border border-blue-100">
             <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-2">
               <AlertCircle size={16} /> Formatting Guide
             </h3>
             <p className="text-xs text-blue-700 leading-relaxed">
               Write the <b>Brand Name</b> as a header, then list products below it in the format: <br/>
               <code className="bg-blue-100 px-1 font-bold">Product Name Weight — ₹Price</code>
             </p>
          </div>
        </div>

        {/* Preview Section */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white shadow-sm border border-gray-100 h-[600px] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 bg-gray-50/50">
              <h2 className="font-bold text-gray-900">Import Preview ({parsedProducts.length} Items)</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {parsedProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-300 p-12 text-center">
                  <FileBox size={60} className="mb-4 opacity-10" />
                  <p className="font-medium text-gray-400">Parsed products will appear here.</p>
                </div>
              ) : (
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="sticky top-0 bg-white z-10 border-b border-gray-100">
                    <tr className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                      <th className="px-6 py-3">Brand & Product</th>
                      <th className="px-6 py-3 text-center">Weight</th>
                      <th className="px-6 py-3 text-right">Price</th>
                      <th className="px-6 py-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {parsedProducts.map((p, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900 leading-tight">{p.product_name}</p>
                          <p className="text-[10px] text-savf-primary font-bold uppercase">{p.brand_name}</p>
                        </td>
                        <td className="px-6 py-4 text-center">
                           <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold">
                             {p.weight}
                           </span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-gray-700">₹{p.price}</td>
                        <td className="px-6 py-4 text-center">
                          <button 
                            onClick={() => setParsedProducts(prev => prev.filter((_, i) => i !== idx))}
                            className="text-red-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <button 
                onClick={handleImport}
                disabled={parsedProducts.length === 0 || importing}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-bold shadow-xl transition-all ${
                  success 
                    ? 'bg-green-500 text-white' 
                    : 'bg-savf-primary text-white hover:bg-savf-primary-dark shadow-savf-primary/20'
                } disabled:opacity-50`}
              >
                {importing ? (
                  <RefreshCcw className="animate-spin" size={20} />
                ) : success ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <Save size={20} />
                )}
                {success ? "Success! Redirecting..." : `Import ${parsedProducts.length} Products`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
