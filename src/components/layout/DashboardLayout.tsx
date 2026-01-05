import { Outlet } from "react-router";
import { Navbar } from "./Navbar";

export function DashboardLayout() {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="min-h-[calc(100vh-3.5rem)]">
        <Outlet />
      </main>
    </div>
  );
}
