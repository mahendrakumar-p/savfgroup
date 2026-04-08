import { Bell, Search, User, Menu } from "lucide-react";

export default function Header({ onMenuClick }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 md:px-8 shrink-0">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 text-gray-500 hover:text-savf-primary md:hidden"
        >
          <Menu size={24} />
        </button>

        <div className="flex max-w-xl flex-1 items-center gap-3 rounded-lg bg-savf-bg px-3 py-2 text-gray-400 focus-within:ring-2 focus-within:ring-savf-primary/20">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products..."
            className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-gray-500 hover:text-savf-primary transition-colors">
          <Bell size={20} />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500 border-2 border-white"></span>
        </button>
        
        <div className="h-6 w-px bg-gray-200"></div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-900 leading-none">Admin</p>
            <p className="text-xs text-gray-500 mt-1">Administrator</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-savf-primary/10 text-savf-primary">
            <User size={20} />
          </div>
        </div>
      </div>
    </header>
  );
}
