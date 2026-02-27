"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, Switch } from "@heroui/react";
import { Icon } from "@iconify/react";

import { useTheme } from "@/app/hooks/use-theme";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-content1/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/products" className="flex items-center gap-2">
            <div className="bg-primary-500 rounded-full p-2">
              <Icon icon="lucide:shopping-bag" className="text-white text-lg" />
            </div>
            <span className="font-bold text-lg text-primary-600">Storefront</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            {[
              { href: "/products", label: "Products", icon: "lucide:package" },
              { href: "/cart", label: "Cart", icon: "lucide:shopping-cart" },
              { href: "/admin/dashboard", label: "Admin", icon: "lucide:shield" },
            ].map((item) => {
              const active =
                pathname === item.href ||
                (item.href === "/products" && pathname.startsWith("/products/")) ||
                (item.href === "/admin/dashboard" && pathname.startsWith("/admin/"));
              return (
                <Button
                  key={item.href}
                  as={Link}
                  href={item.href}
                  variant={active ? "solid" : "flat"}
                  color={active ? "primary" : "default"}
                  size="sm"
                  startContent={<Icon icon={item.icon} />}
                >
                  {item.label}
                </Button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Icon icon="lucide:sun" className={isDark ? "text-default-400" : "text-primary-500"} />
            <Switch
              size="sm"
              color="primary"
              isSelected={isDark}
              onValueChange={(value) => setTheme(value ? "dark" : "light")}
            />
            <Icon icon="lucide:moon" className={isDark ? "text-primary-500" : "text-default-400"} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
