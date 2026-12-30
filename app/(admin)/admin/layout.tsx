import { ReactNode } from "react";
import { redirect } from "next/navigation";

import AdminShell from "@/components/admin/layout/AdminShell";
import { isAdmin } from "@/lib/access";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await isAdmin())) {
    redirect("/login");
  }

  return <AdminShell>{children}</AdminShell>;
}