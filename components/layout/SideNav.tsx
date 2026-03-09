"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Home, Users, Settings } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming you put the twMerge function here

export const SideNav = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { label: 'Dashboard', href: '/', icon: Home },
    { label: 'Users', href: '/users', icon: Users },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className={cn(
      "flex flex-col h-screen bg-gray-900 text-white transition-all duration-300 ease-in-out border-r border-gray-800",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Header / Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        {!isCollapsed && <span className="font-bold text-lg">SuperApp Tester</span>}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 hover:bg-gray-800 rounded-md transition-colors"
        >
          {isCollapsed ? <Menu size={20} /> : <X size={20} />}
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 py-4 flex flex-col gap-2 px-2">
        {navItems.map((item) => (
          <Link 
            key={item.label} 
            href={item.href}
            className="flex items-center gap-3 px-2 py-2.5 rounded-md hover:bg-gray-800 transition-colors"
            title={isCollapsed ? item.label : undefined}
          >
            <item.icon size={20} className="shrink-0" />
            {!isCollapsed && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
};
