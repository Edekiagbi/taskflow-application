import { Outlet } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { WorkspaceProvider } from "@/context/WorkspaceContext";

export default function AppLayout() {
  return (
    <WorkspaceProvider>
      <DashboardLayout>
        <Outlet />
      </DashboardLayout>
    </WorkspaceProvider>
  );
}
