import React from "react";

import { StorefrontShell } from "@/app/components/storefront-shell";

export default function CartLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
