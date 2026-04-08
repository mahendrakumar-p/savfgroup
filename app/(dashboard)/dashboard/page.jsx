"use client";

import { useState, useEffect } from "react";
import { 
  Package, 
  Barcode, 
  Scan, 
  Layers, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  Plus,
  RefreshCcw,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    productsCount: 0,
    batchesCount: 0,
    recentProducts: [],
    scansCount: 92, // Placeholder until scanning table is implemented
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch total products count
      const { count: pCount, error: pError } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });
      
      if (pError) throw pError;

      // 2. Fetch total batches count
      const { count: bCount, error: bError } = await supabase
        .from('batches')
        .select('*', { count: 'exact', head: true });

      if (bError) throw bError;

      // 3. Fetch recent products
      const { data: recent, error: rError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (rError) throw rError;

      setData({
        productsCount: pCount || 0,
        batchesCount: bCount || 0,
        recentProducts: recent || [],
        scansCount: 92
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { name: "Total Products", value: data.productsCount, subtitle: "All Inventory", icon: Package, color: "bg-blue-500" },
    { name: "Total Barcodes", value: data.productsCount, subtitle: "All Generated", icon: Barcode, color: "bg-green-500" },
    { name: "Today's Scans", value: data.scansCount, subtitle: "+12 from yesterday", icon: Scan, color: "bg-purple-500" },
    { name: "Total Batches", value: data.batchesCount, subtitle: "Active Batches", icon: Layers, color: "bg-orange-500" },
  ];

  // Derived activities from recent products
  const activities = data.recentProducts.slice(0, 3).map(p => ({
    type: "add",
    title: "New product added",
    desc: `${p.brand_name} ${p.product_name} (${p.weight})`,
    time: "Latest", // In a real app, calculate relative time from p.created_at
    icon: Plus,
    iconColor: "text-green-600 bg-green-100"
  }));

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <RefreshCcw className="animate-spin mx-auto mb-4 text-savf-primary" size={40} />
          <p className="text-gray-500 font-medium tracking-tight">Updating dashboard statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome back, Admin! Here's what's happening with your products.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="flex flex-col rounded-xl bg-white p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color} text-white shadow-lg`}>
                <stat.icon size={24} />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
                <TrendingUp size={12} />
                <span>Active</span>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
              <p className="mt-1 text-xs text-gray-400">{stat.subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Products Table */}
        <div className="lg:col-span-2 rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <h2 className="font-bold text-gray-900">Recent Products</h2>
            <Link href="/products" className="text-xs font-semibold text-savf-primary hover:underline flex items-center gap-1">
              View All Products <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-3">Product Name</th>
                  <th className="px-6 py-3">Weight</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">EAN Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.recentProducts.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                      <AlertCircle className="mx-auto mb-2 text-gray-300" size={32} />
                      No products found. Add your first product to see it here.
                    </td>
                  </tr>
                ) : (
                  data.recentProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        <div>
                          {product.product_name}
                          <p className="text-xs font-normal text-gray-400 mt-0.5">{product.brand_name}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{product.weight}</td>
                      <td className="px-6 py-4 text-gray-600 font-medium">₹{product.price}</td>
                      <td className="px-6 py-4 font-mono text-gray-500 text-xs">{product.ean_code}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl bg-white shadow-sm border border-gray-100 h-fit">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <h2 className="font-bold text-gray-900">Recent Activity</h2>
            <Link href="#" className="text-xs font-semibold text-savf-primary hover:underline">View All</Link>
          </div>
          <div className="p-6 space-y-6">
            {activities.length === 0 ? (
                 <p className="text-xs text-center text-gray-400 italic py-4">No recent activity to show.</p>
            ) : (
              activities.map((activity, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${activity.iconColor}`}>
                    <activity.icon size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-900">{activity.title}</p>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Clock size={10} /> {activity.time}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{activity.desc}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 pt-0">
             <div className="rounded-xl bg-gray-50 p-4 border border-dashed border-gray-200">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 text-center">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/add-product" className="flex flex-col items-center justify-center p-3 bg-white rounded-lg border border-gray-100 hover:border-savf-primary transition-all text-center group">
                    <Plus size={20} className="text-savf-primary mb-1" />
                    <span className="text-[10px] font-bold text-gray-600 uppercase group-hover:text-savf-primary">Add Product</span>
                  </Link>
                  <Link href="/scan" className="flex flex-col items-center justify-center p-3 bg-white rounded-lg border border-gray-100 hover:border-savf-primary transition-all text-center group">
                    <Scan size={20} className="text-savf-primary mb-1" />
                    <span className="text-[10px] font-bold text-gray-600 uppercase group-hover:text-savf-primary">Scan Code</span>
                  </Link>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
