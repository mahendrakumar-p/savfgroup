"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PackagePlus, RefreshCcw, Save, Trash2, Info, Barcode } from "lucide-react";
import BarcodeDisplay from "@/components/BarcodeDisplay";
import { generateEAN13 } from "@/lib/eanGenerator";
import { generateProductCode } from "@/lib/batchGenerator";
import { supabase } from "@/lib/supabase";

const BRANDS = ["Sri Balaji Gold", "NTR Gold", "Tiger Gold", "Other"];
const WEIGHTS = ["500g", "1kg", "5kg", "Other"];

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    brand_name: BRANDS[0],
    product_name: "",
    weight: WEIGHTS[0],
    price: "",
    description: "",
    product_code: "",
    ean_code: "",
  });

  // Auto-generate codes when relevant fields change
  useEffect(() => {
    const updatePreview = async () => {
      if (formData.brand_name && formData.product_name) {
        const code = generateProductCode(formData.brand_name, formData.product_name);
        
        // Fetch real next sequence for preview
        const prefix = process.env.NEXT_PUBLIC_COMPANY_PREFIX || "8909001";
        
        try {
          const { data: lastProducts } = await supabase
            .from('products')
            .select('ean_code')
            .order('ean_code', { ascending: false })
            .limit(1);

          let nextSequence = 1;
          if (lastProducts && lastProducts.length > 0) {
            const lastEan = lastProducts[0].ean_code;
            const sequenceStr = lastEan.substring(prefix.length, prefix.length + 5);
            nextSequence = parseInt(sequenceStr) + 1;
          }

          setFormData(prev => ({
            ...prev,
            product_code: code,
            ean_code: generateEAN13(prefix, nextSequence)
          }));
        } catch (err) {
          // Fallback to a random-ish preview if fetch fails
          setFormData(prev => ({
            ...prev,
            product_code: code,
            ean_code: generateEAN13(prefix, Math.floor(Math.random() * 90000) + 10000)
          }));
        }
      }
    };

    updatePreview();
  }, [formData.brand_name, formData.product_name, formData.weight]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const generateNewBarcode = async () => {
    setLoading(true);
    try {
      // IMPROVED: Fetch the highest sequence number instead of just the count
      const { data: lastProducts, error: pError } = await supabase
        .from('products')
        .select('ean_code')
        .order('ean_code', { ascending: false })
        .limit(1);
      
      if (pError) throw pError;
      
      let nextSequence = 1;
      if (lastProducts && lastProducts.length > 0) {
        // Extract the 5-digit sequence from the existing EAN (8909001XXXXXC)
        const lastEan = lastProducts[0].ean_code;
        const prefix = process.env.NEXT_PUBLIC_COMPANY_PREFIX || "8909001";
        const sequenceStr = lastEan.substring(prefix.length, prefix.length + 5);
        nextSequence = parseInt(sequenceStr) + 1;
      }
      
      const prefix = process.env.NEXT_PUBLIC_COMPANY_PREFIX || "8909001";
      const newEan = generateEAN13(prefix, nextSequence);
      
      setFormData(prev => ({ ...prev, ean_code: newEan }));
    } catch (err) {
      console.error("Error generating barcode:", err);
      // Fallback
      const randomSeq = Math.floor(Math.random() * 99999);
      const prefix = process.env.NEXT_PUBLIC_COMPANY_PREFIX || "8909001";
      setFormData(prev => ({ ...prev, ean_code: generateEAN13(prefix, randomSeq) }));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { error } = await supabase
        .from('products')
        .insert([formData]);

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        router.push("/products");
      }, 1500);
    } catch (err) {
      console.error("Error saving product:", err.message);
      alert("Failed to save product: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        <p className="text-gray-500">Create a new product and automatically generate its EAN-13 barcode.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Product Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Brand Name</label>
                <select 
                  name="brand_name"
                  value={formData.brand_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                >
                  {BRANDS.map(brand => <option key={brand} value={brand}>{brand}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Product Name</label>
                <input 
                  type="text"
                  name="product_name"
                  required
                  placeholder="e.g. Idly Rawa"
                  value={formData.product_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Weight</label>
                <select 
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                >
                  {WEIGHTS.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Price (₹)</label>
                <input 
                  type="number"
                  name="price"
                  required
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Description</label>
              <textarea 
                name="description"
                rows="4"
                placeholder="Details about the product ingredients, use, etc."
                value={formData.description}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20 resize-none"
              ></textarea>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              type="submit" 
              disabled={loading}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg bg-savf-primary py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-savf-primary-dark ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? <RefreshCcw className="animate-spin" size={20} /> : <Save size={20} />}
              {success ? "Saved Successfully!" : "Save Product"}
            </button>
            <button 
              type="button" 
              onClick={() => router.push("/products")}
              className="flex items-center justify-center gap-2 rounded-lg bg-gray-100 px-6 py-3 text-sm font-bold text-gray-600 transition-all hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Barcode Preview Sidebar */}
        <div className="space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-4 mb-4 flex items-center gap-2">
               <Barcode size={18} className="text-savf-primary" /> Auto Generated Barcode
            </h2>
            
            <div className="flex flex-col items-center justify-center space-y-4 pt-2">
              <BarcodeDisplay 
                value={formData.ean_code} 
                className="w-full aspect-video border rounded-xl"
              />
              
              <div className="w-full space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Product Code</span>
                  <span className="text-sm font-mono font-bold text-gray-700">{formData.product_code || "---"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">EAN Number</span>
                  <span className="text-sm font-mono font-bold text-gray-700">{formData.ean_code || "---"}</span>
                </div>
              </div>

              <button 
                type="button"
                onClick={generateNewBarcode}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all"
              >
                <RefreshCcw size={14} className={loading ? "animate-spin" : ""} />
                Regenerate Code
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 p-6 border border-blue-100">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 text-blue-600">
                <Info size={18} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-blue-900">EAN-13 Standards</h3>
                <p className="text-xs text-blue-700 leading-relaxed">
                  Our system uses the <b>{process.env.NEXT_PUBLIC_COMPANY_PREFIX || "8909001"}</b> prefix. Codes are calculated with a modulo-10 check digit for maximum accuracy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
