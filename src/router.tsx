import { createBrowserRouter, Navigate } from "react-router";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProjectLayout } from "@/components/layout/ProjectLayout";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { LogsPage } from "@/pages/LogsPage";
import { SettingsPage } from "@/pages/SettingsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      {
        index: true,
        Component: ProjectsPage,
      },
      {
        path: "projects/:projectId",
        Component: ProjectLayout,
        children: [
          {
            index: true,
            element: <Navigate to="logs" replace />,
          },
          {
            path: "logs",
            Component: LogsPage,
          },
          {
            path: "settings",
            Component: SettingsPage,
          },
        ],
      },
    ],
  },
]);
