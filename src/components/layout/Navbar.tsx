import { Link } from "react-router";
import { IconTerminal2 } from "@tabler/icons-react";
import { ProjectSelector } from "@/components/ProjectSelector";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center px-4 gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <IconTerminal2 className="size-5 text-primary" />
          <span>Instalog</span>
        </Link>

        {/* Project Selector */}
        <ProjectSelector />

        {/* Spacer for future user menu */}
        <div className="flex-1" />
      </div>
    </header>
  );
}
