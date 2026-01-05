import { NavLink, useParams } from "react-router";
import { IconFileText, IconSettings } from "@tabler/icons-react";
import { cn } from "@/utils/cn";

const navItems = [
  { to: "logs", label: "Logs", icon: IconFileText },
  { to: "settings", label: "Settings", icon: IconSettings },
];

export function Sidebar() {
  const { projectId } = useParams<{ projectId: string }>();

  return (
    <aside className="w-56 border-r border-border bg-background min-h-[calc(100vh-3.5rem)] p-4">
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={`/projects/${projectId}/${item.to}`}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )
            }
          >
            <item.icon className="size-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
