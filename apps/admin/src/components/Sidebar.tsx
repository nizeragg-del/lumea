'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart2, 
  Tag, 
  Monitor, 
  Settings, 
  Search,
  Plus,
  Palette,
  FileText,
  Globe
} from 'lucide-react';
import { cn } from '../utils/cn';

const menuItems = [
  { icon: Home, label: 'Início', href: '/admin' },
  { icon: ShoppingCart, label: 'Pedidos', href: '/admin/orders' },
  { icon: Package, label: 'Produtos', href: '/admin/products' },
  { icon: Users, label: 'Clientes', href: '/admin/customers' },
  { icon: Tag, label: 'Descontos', href: '/admin/discounts' },
  { icon: BarChart2, label: 'Análises', href: '/admin/analytics' },
];

const storeSubItems = [
  { label: 'Coleções', href: '/admin/collections' },
  { label: 'Navegação', href: '/admin/navigation' },
  { label: 'Temas', href: '/admin/themes' },
  { label: 'Páginas', href: '/admin/pages' },
  { label: 'Preferências', href: '/admin/settings/preferences' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen bg-[#ebebeb] border-r border-[#d4d4d4] flex flex-col z-30 overflow-y-auto">
      {/* Search / Store Selector */}
      <div className="p-3">
        <div className="bg-white border border-gray-300 rounded-lg flex items-center px-3 py-1.5 shadow-sm group focus-within:ring-2 focus-within:ring-black focus-within:border-transparent transition-all">
          <Search size={14} className="text-gray-400 group-focus-within:text-black" />
          <input 
            type="text" 
            placeholder="Pesquisar" 
            className="ml-2 bg-transparent text-sm w-full outline-none text-gray-700"
          />
          <span className="text-[10px] bg-gray-100 px-1 rounded text-gray-500 font-mono">CTRL K</span>
        </div>
      </div>

      {/* Main Menu */}
      <nav className="flex-1 px-2 space-y-0.5 mt-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-1.5 rounded-md text-sm font-medium transition-all group",
                isActive 
                  ? "bg-white text-black shadow-sm" 
                  : "text-gray-600 hover:bg-[#e3e3e3] hover:text-black"
              )}
            >
              <item.icon 
                size={18} 
                className={cn(
                  "transition-colors",
                  isActive ? "text-black" : "text-gray-500 group-hover:text-black"
                )} 
              />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-6 pb-2 px-3">
          <div className="flex items-center justify-between group">
             <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Canais de Vendas</h3>
             <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-200 rounded">
                <Plus size={10} />
             </button>
          </div>
        </div>

        <div className="space-y-0.5">
          <div className={cn(
            "flex items-center gap-3 px-3 py-1.5 rounded-md text-sm font-medium text-gray-600 cursor-default",
            pathname.includes('/admin/themes') || pathname.includes('/admin/pages') ? "text-black font-bold" : ""
          )}>
            <Monitor size={18} className="text-gray-500" />
            Loja Virtual
          </div>
          <div className="ml-9 space-y-0.5">
            {storeSubItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={cn(
                    "block px-3 py-1 rounded-md text-xs transition-all",
                    isActive 
                      ? "text-black font-bold" 
                      : "text-gray-500 hover:text-black hover:bg-[#e3e3e3]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Footer / Account */}
      <div className="p-3 border-t border-[#d4d4d4] mt-auto">
        <Link 
          href="/admin/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-[#e3e3e3] hover:text-black transition-all"
        >
          <Settings size={18} className="text-gray-500" />
          Configurações
        </Link>
        <div className="mt-2 flex items-center gap-3 px-3 py-2 rounded-lg bg-white border border-gray-200 shadow-sm">
           <div className="w-8 h-8 rounded bg-black text-white flex items-center justify-center font-bold text-xs">ML</div>
           <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-bold truncate">Minha Loja</span>
              <span className="text-[10px] text-gray-400 truncate">SaaS Enterprise</span>
           </div>
        </div>
      </div>
    </aside>
  );
}
