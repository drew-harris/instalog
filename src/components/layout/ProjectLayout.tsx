import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";

export function ProjectLayout() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-6">
        <Outlet />
      </div>
    </div>
  );
}
