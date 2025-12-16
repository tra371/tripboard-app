import type { ReactNode } from "react";
import Sidebar from "@/app/components/Sidebar";

const AppLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </main>
    </div>
  );
};

export default AppLayout;
