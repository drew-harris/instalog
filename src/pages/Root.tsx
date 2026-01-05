import { Outlet } from "react-router";
import "../index.css";

export function Root() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Outlet />
    </div>
  );
}
