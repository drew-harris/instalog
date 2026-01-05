import { Link } from "react-router";
import { IconFolder, IconPlus, IconCalendar } from "@tabler/icons-react";
import { Result, useAtomValue } from "@effect-atom/atom-react";
import { queryAtom } from "@/lib/instant-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { CreateProjectDialog } from "@/components/CreateProjectDialog";

const projectsAtom = queryAtom({
  projects: { $: { order: { createdAt: "desc" } } },
});

export function ProjectsPage() {
  const projectsResult = useAtomValue(projectsAtom);

  return (
    <div className="container max-w-5xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage your log collection projects
          </p>
        </div>
        <CreateProjectDialog>
          <Button>
            <IconPlus className="size-4 mr-2" />
            New Project
          </Button>
        </CreateProjectDialog>
      </div>

      {Result.builder(projectsResult)
        .onError((error) => (
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-destructive">
                Error loading projects: {error.message}
              </div>
            </CardContent>
          </Card>
        ))
        .onWaiting(() => (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-5 bg-muted rounded w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-muted rounded w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ))
        .onSuccess(({ projects }) =>
          projects.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <EmptyState
                  icon={IconFolder}
                  title="No projects yet"
                  description="Create your first project to start collecting logs from your applications."
                  action={
                    <CreateProjectDialog>
                      <Button>
                        <IconPlus className="size-4 mr-2" />
                        Create your first project
                      </Button>
                    </CreateProjectDialog>
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}/logs`}
                  className="block"
                >
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <IconFolder className="size-4 text-primary" />
                        {project.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <IconCalendar className="size-3.5" />
                        Created{" "}
                        {new Date(project.createdAt).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ),
        )
        .render()}
    </div>
  );
}
