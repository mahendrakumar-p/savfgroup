"use client";

import { useState, useEffect } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  Printer, 
  MoreVertical, 
  Trash2, 
  Edit,
  Download,
  AlertCircle,
  RefreshCcw
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BarcodeDisplay from "@/components/BarcodeDisplay";
import { supabase } from "@/lib/supabase";

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [printModal, setPrintModal] = useState({ isOpen: false, product: null, quantity: 50 });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.brand_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.ean_code.includes(searchTerm)
  );

  const handlePrint = (product) => {
    setPrintModal({ isOpen: true, product, quantity: 50 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">Products</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your product inventory and generate labels.</p>
        </div>
        <Link 
          href="/add-product" 
          className="flex items-center justify-center gap-2 rounded-xl bg-savf-primary px-5 py-3 text-sm font-bold text-white shadow-xl shadow-savf-primary/20 transition-all hover:bg-savf-primary-dark active:scale-95"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex flex-1 items-center gap-2 rounded-lg bg-white border border-gray-200 px-3 py-2 text-gray-400 focus-within:ring-2 focus-within:ring-savf-primary/20 transition-all">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, brand or barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-transparent text-sm text-gray-900 outline-none"
          />
        </div>
        <button className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
          <Filter size={18} />
          Filters
        </button>
      </div>

      {/* Products Table */}
      <div className="rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4 text-center">Weight</th>
                <th className="px-6 py-4 text-center">Price</th>
                <th className="px-6 py-4">Barcode Number</th>
                <th className="px-6 py-4">Label Preview</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                    <RefreshCcw className="animate-spin mx-auto mb-2" size={24} />
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                    <AlertCircle className="mx-auto mb-2 text-gray-300" size={32} />
                    No products found. Add your first product to get started.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-gray-900 group-hover:text-savf-primary transition-colors">{product.product_name}</p>
                        <p className="text-xs text-gray-500">{product.brand_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600 uppercase tracking-tighter">
                        {product.weight}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-gray-700">₹{product.price}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs text-gray-900 font-bold tracking-tight">{product.ean_code}</span>
                        <span className="text-[10px] text-gray-400 uppercase font-medium">{product.product_code}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <BarcodeDisplay 
                        value={product.ean_code} 
                        height={30} 
                        width={1.5} 
                        fontSize={10} 
                        className="scale-90 origin-left border-none shadow-none p-0 group-hover:scale-100 transition-transform" 
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handlePrint(product)}
                          className="p-2 text-gray-400 hover:text-savf-primary hover:bg-savf-primary/5 rounded-lg transition-all"
                          title="Print Barcodes"
                        >
                          <Printer size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all">
                          <Edit size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Modal */}
      {printModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="text-center space-y-2 mb-6">
              <div className="mx-auto w-12 h-12 bg-savf-primary/10 rounded-full flex items-center justify-center text-savf-primary">
                <Printer size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Print Barcodes</h3>
              <p className="text-sm text-gray-500">How many labels do you need for <b>{printModal.product?.product_name}</b>?</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-center gap-4">
                <button 
                  onClick={() => setPrintModal(p => ({ ...p, quantity: Math.max(1, p.quantity - 10) }))}
                  className="w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
                >
                  -10
                </button>
                <input 
                  type="number"
                  value={printModal.quantity}
                  onChange={(e) => setPrintModal(p => ({ ...p, quantity: parseInt(e.target.value) || 0 }))}
                  className="w-24 text-center text-2xl font-bold text-gray-900 border-b-2 border-savf-primary outline-none py-2"
                />
                <button 
                  onClick={() => setPrintModal(p => ({ ...p, quantity: p.quantity + 10 }))}
                  className="w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
                >
                  +10
                </button>
              </div>

              <div className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex-1">
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Batch Info</p>
                    <p className="text-xs text-gray-600 font-medium">Standard label size: 50mm x 25mm</p>
                  </div>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setPrintModal({ isOpen: false, product: null, quantity: 50 })}
                  className="flex-1 py-3 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    // Navigate to scan page or print preview route (to be implemented)
                    router.push(`/print?id=${printModal.product.id}&qty=${printModal.quantity}`);
                  }}
                  className="flex-[2] flex items-center justify-center gap-2 rounded-xl bg-savf-primary py-3 text-sm font-bold text-white shadow-lg hover:bg-savf-primary-dark transition-all"
                >
                  <Printer size={18} />
                  Start Printing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
