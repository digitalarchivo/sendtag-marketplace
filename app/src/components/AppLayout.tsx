"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectWallet } from "./ConnectWallet";

const navItems = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/list", label: "List", icon: "◇" },
  { href: "/activity", label: "Activity", icon: "◈" },
  { href: "/explore", label: "Explore", icon: "◎" },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-[#111618]">
      {/* Sidebar - /send style */}
      <aside className="w-56 shrink-0 border-r border-[#2e373a] bg-[#111618]">
        <div className="flex h-full flex-col p-4">
          <Link href="/" className="mb-8 text-xl font-semibold text-white">
            /send
          </Link>
          <nav className="flex flex-1 flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-[#1a2226] text-white"
                      : "text-[#a0a0a0] hover:bg-[#1a2226] hover:text-white"
                  }`}
                >
                  <span className="text-base opacity-80">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-[#2e373a] pt-4">
            <ConnectWallet />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
