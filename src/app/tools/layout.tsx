import type { ReactNode } from "react";
import { ToolboxSidebar } from "@/components/layout/ToolboxSidebar";

export default function ToolsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
      <ToolboxSidebar />
      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
