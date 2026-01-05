import { createBrowserRouter } from "react-router";
import { Root } from "./pages/Root";
import { Dashboard } from "./pages/Dashboard";
import { LogsDashboard } from "./pages/LogsDashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
{
      index: true,
      Component: Dashboard,
    },
    {
      path: "logs",
      Component: LogsDashboard,
    },
    ],
  },
]);
