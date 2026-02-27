import { redirect } from "next/navigation";

export default function LegacyDashboardProductsPage() {
  redirect("/admin/products");
}

