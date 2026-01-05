import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { IconKey, IconTrash, IconRefresh } from "@tabler/icons-react";
import { Result, useAtomValue } from "@effect-atom/atom-react";
import { db, queryAtomFamily } from "@/lib/instant-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiKeyDisplay } from "@/components/ApiKeyDisplay";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Generate a prefixed API key
const generateApiKey = () => `il_${crypto.randomUUID().replace(/-/g, "")}`;

const projectAtomFamily = queryAtomFamily((projectId: string) => ({
  projects: {
    $: { where: { id: projectId } },
    logs: {},
  },
}));

export function SettingsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const projectResult = useAtomValue(projectAtomFamily(projectId!));
  const [isRotating, setIsRotating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const project = Result.isSuccess(projectResult)
    ? projectResult.value.projects[0]
    : null;

  const handleRotateKey = async () => {
    if (!project) return;
    setIsRotating(true);
    try {
      await db.transact(
        db.tx.projects[project.id]!.update({
          apiKey: generateApiKey(),
        }),
      );
    } finally {
      setIsRotating(false);
    }
  };

  const handleDelete = async () => {
    if (!project) return;
    setIsDeleting(true);
    try {
      // Delete all logs first
      const logDeletes = (project.logs ?? []).map((log) =>
        db.tx.logs[log.id]!.delete(),
      );
      await db.transact([
        ...logDeletes,
        db.tx.projects[project.id]!.delete(),
      ]);
      navigate("/");
    } catch {
      setIsDeleting(false);
    }
  };

  if (!projectId) {
    return <div>Project not found</div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your project settings and API key
        </p>
      </div>

      {Result.builder(projectResult)
        .onError((error) => (
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-destructive">
                Error: {error.message}
              </div>
            </CardContent>
          </Card>
        ))
        .onWaiting(() => (
          <Card className="animate-pulse">
            <CardHeader>
              <div className="h-5 bg-muted rounded w-1/3" />
            </CardHeader>
            <CardContent>
              <div className="h-10 bg-muted rounded" />
            </CardContent>
          </Card>
        ))
        .onSuccess(({ projects }) => {
          const project = projects[0];
          if (!project) {
            return (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm text-muted-foreground">
                    Project not found
                  </div>
                </CardContent>
              </Card>
            );
          }

          return (
            <>
              {/* Project Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Project Information</CardTitle>
                  <CardDescription>Basic project details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Name</label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {project.name}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Created</label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(project.createdAt).toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* API Key */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconKey className="size-5" />
                    API Key
                  </CardTitle>
                  <CardDescription>
                    Use this key to send logs to this project via the ingest API
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ApiKeyDisplay apiKey={project.apiKey} />
                  <div className="flex items-center gap-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <IconRefresh className="size-4 mr-2" />
                          Rotate Key
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Rotate API Key?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will generate a new API key. The old key will
                            stop working immediately. Make sure to update your
                            applications with the new key.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleRotateKey}
                            disabled={isRotating}
                          >
                            {isRotating ? "Rotating..." : "Rotate Key"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-4 text-sm">
                    <p className="font-medium mb-2">Usage Example</p>
                    <pre className="text-xs text-muted-foreground overflow-x-auto">
{`curl -X POST ${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}/api/ingest \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${project.apiKey}" \\
  -d '{"message": "Hello from my app!"}'`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>
                    Irreversible actions that affect your project
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive">
                        <IconTrash className="size-4 mr-2" />
                        Delete Project
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Project?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete the project "{project.name}" and all of its
                          logs.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDelete}
                          disabled={isDeleting}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {isDeleting ? "Deleting..." : "Delete Project"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            </>
          );
        })
        .render()}
    </div>
  );
}
