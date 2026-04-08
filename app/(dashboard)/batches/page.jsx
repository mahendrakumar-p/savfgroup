"use client";

import { useState, useEffect } from "react";
import { 
  Plus, 
  Layers, 
  Calendar, 
  RefreshCcw, 
  Save, 
  History,
  CheckCircle2,
  ChevronDown
} from "lucide-react";
import { format, addMonths } from "date-fns";
import { generateBatchNumber } from "@/lib/batchGenerator";
import { supabase } from "@/lib/supabase";

export default function BatchesPage() {
  const [products, setProducts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    product_id: "",
    mfg_date: format(new Date(), "yyyy-MM-dd"),
    exp_date: format(addMonths(new Date(), 12), "yyyy-MM-dd"),
    batch_number: ""
  });

  useEffect(() => {
    fetchProducts();
    fetchBatches();
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('id, product_name, brand_name, product_code');
    setProducts(data || []);
  };

  const fetchBatches = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('batches')
      .select('*, products(product_name, brand_name)')
      .order('created_at', { ascending: false });
    setBatches(data || []);
    setLoading(false);
  };

  const handleProductChange = (productId) => {
    const selectedProduct = products.find(p => p.id === productId);
    if (selectedProduct) {
      const batchNum = generateBatchNumber(selectedProduct.product_code, new Date(formData.mfg_date));
      setFormData(prev => ({ ...prev, product_id: productId, batch_number: batchNum }));
    }
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    if (!formData.product_id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('batches')
        .insert([formData]);

      if (error) throw error;

      alert("Batch generated successfully!");
      fetchBatches();
    } catch (err) {
      console.error("Error saving batch:", err);
      alert("Failed to save batch: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Batches</h1>
        <p className="text-gray-500 text-sm">Generate and track product batches for manufacturing and expiry management.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Batch Form */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 md:sticky md:top-8">
            <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Plus size={20} className="text-savf-primary" /> Generate New Batch
            </h2>

            <form onSubmit={handleSaveBatch} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Select Product</label>
                <div className="relative">
                  <select 
                    required
                    value={formData.product_id}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                  >
                    <option value="">Select a product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.brand_name} {p.product_name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-3.5 text-gray-400 pointer-events-none" size={16} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">MFG Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.mfg_date}
                    onChange={(e) => setFormData(p => ({ ...p, mfg_date: e.target.value }))}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">EXP Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.exp_date}
                    onChange={(e) => setFormData(p => ({ ...p, exp_date: e.target.value }))}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-savf-primary/20"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-savf-sidebar text-white space-y-2">
                <p className="text-[10px] uppercase font-bold tracking-widest text-white/50">Generated Batch Number</p>
                <p className="text-2xl font-mono font-bold text-savf-secondary">{formData.batch_number || "---"}</p>
              </div>

              <button 
                type="submit"
                disabled={saving || !formData.product_id}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-savf-primary py-3.5 text-sm font-bold text-white shadow-lg hover:bg-savf-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? <RefreshCcw size={18} className="animate-spin" /> : <Save size={18} />}
                Generate & Save Batch
              </button>
            </form>
          </div>
        </div>

        {/* Batch History Table */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl bg-white shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <History size={18} className="text-savf-primary" /> Recent Batches
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Batch Number</th>
                    <th className="px-6 py-4">Dates</th>
                    <th className="px-6 py-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                        <RefreshCcw className="animate-spin mx-auto mb-2" size={24} />
                        Loading history...
                      </td>
                    </tr>
                  ) : batches.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                        No batches recorded yet.
                      </td>
                    </tr>
                  ) : (
                    batches.map((batch) => (
                      <tr key={batch.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-bold text-gray-900">{batch.products?.product_name}</p>
                            <p className="text-xs text-gray-500">{batch.products?.brand_name}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-savf-primary">{batch.batch_number}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <p className="text-[10px] text-gray-400 uppercase font-medium">MFG: {batch.mfg_date}</p>
                            <p className="text-[10px] text-gray-400 uppercase font-medium">EXP: {batch.exp_date}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold text-green-600 uppercase tracking-tighter">
                            <CheckCircle2 size={10} /> Active
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
