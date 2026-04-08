"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  PackagePlus, 
  Package, 
  Barcode, 
  Scan, 
  Layers, 
  LogOut,
  ChevronRight,
  FileBox,
  X
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Add Product", href: "/add-product", icon: PackagePlus },
  { name: "Products", href: "/products", icon: Package },
  { name: "Barcodes", href: "/barcodes", icon: Barcode },
  { name: "Scan Barcode", href: "/scan", icon: Scan },
  { name: "Batches", href: "/batches", icon: Layers },
  { name: "Bulk Import", href: "/bulk-import", icon: FileBox },
];

export default function Sidebar({ onClose }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.push("/login");
    } catch (err) {
      console.error("Logout error:", err);
      // Fallback redirect even if signOut fails (e.g. session already gone)
      router.push("/login");
    }
  };
   
  return (
    <div className="flex h-full w-64 flex-col bg-savf-sidebar text-white shadow-2xl md:shadow-none">
      <div className="flex h-20 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-lg">
            <img src="/logo.webp" alt="SAVF Logo" className="h-full w-full object-contain" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">SAVF GROUP</span>
        </div>
        
        {/* Mobile Close Button */}
        <button 
          onClick={onClose}
          className="p-2 -mr-2 text-white/60 hover:text-white md:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-4">
        <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-white/40">
          Main Menu
        </div>
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => {
                if (window.innerWidth < 768) onClose();
              }}
              className={`group flex items-center justify-between rounded-lg px-3 py-2.5 transition-all duration-200 ${
                isActive
                  ? "bg-savf-secondary text-black"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={20} className={isActive ? "text-black" : "text-white/60 group-hover:text-white"} />
                <span className="font-medium">{item.name}</span>
              </div>
              {isActive && <ChevronRight size={16} />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-white/40">
          Account
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-white/80 transition-all hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={20} className="text-white/60" />
          <span className="font-medium">Logout</span>
        </button>
      </div>

      <div className="p-4 text-center">
        <p className="text-[10px] text-white/30 uppercase tracking-widest">
          © 2024 SAVF Group
        </p>
      </div>
    </div>
  );
}
