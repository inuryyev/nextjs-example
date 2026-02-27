"use client";
import React, { useEffect, useState } from "react";

import { StatsCard } from "../../components/stats-card";

export default function AdminDashboardPage() {
  const [productCount, setProductCount] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadProductCount = async () => {
      try {
        const res = await fetch("/api/products?limit=1", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          return;
        }
        if (isMounted) {
          setProductCount(typeof data.totalCount === "number" ? data.totalCount : null);
        }
      } catch {
        if (isMounted) {
          setProductCount(null);
        }
      }
    };

    loadProductCount();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatsCard
        title="Total Revenue"
        value="$45,231"
        change="+20.1% from last month"
        isPositive={true}
        icon="lucide:dollar-sign"
        color="primary"
      />
      <StatsCard
        title="Active Users"
        value="1,234"
        change="+12.5% from last month"
        isPositive={true}
        icon="lucide:users"
        color="secondary"
      />
      <StatsCard
        title="Products"
        value={productCount === null ? "..." : String(productCount)}
        change="MongoDB product records"
        isPositive={true}
        icon="lucide:package-open"
        color="warning"
      />
      <StatsCard
        title="Conversion Rate"
        value="2.4%"
        change="+4.1% from last month"
        isPositive={true}
        icon="lucide:percent"
        color="success"
      />
    </div>
  );
}
