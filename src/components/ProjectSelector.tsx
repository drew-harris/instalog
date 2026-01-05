import { useNavigate, useParams } from "react-router";
import { IconChevronDown, IconPlus, IconFolder } from "@tabler/icons-react";
import { Result, useAtomValue } from "@effect-atom/atom-react";
import { queryAtom } from "@/lib/instant-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const projectsAtom = queryAtom({
  projects: { $: { order: { createdAt: "desc" } } },
});

export function ProjectSelector() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const projectsResult = useAtomValue(projectsAtom);

  const projects = Result.isSuccess(projectsResult)
    ? projectsResult.value.projects
    : [];

  const currentProject = projects.find((p) => p.id === projectId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2 min-w-[180px] justify-between">
          <div className="flex items-center gap-2">
            <IconFolder className="size-4 text-muted-foreground" />
            <span className="truncate">
              {currentProject?.name ?? "Select project"}
            </span>
          </div>
          <IconChevronDown className="size-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[220px]">
        <DropdownMenuLabel>Projects</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {projects.length === 0 ? (
          <div className="px-3 py-2 text-sm text-muted-foreground">
            No projects yet
          </div>
        ) : (
          projects.map((project) => (
            <DropdownMenuItem
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}/logs`)}
              className={project.id === projectId ? "bg-accent" : ""}
            >
              <IconFolder className="size-4 mr-2" />
              <span className="truncate">{project.name}</span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/")}>
          <IconPlus className="size-4 mr-2" />
          Create new project
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
