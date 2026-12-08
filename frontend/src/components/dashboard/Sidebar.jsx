import { Link, useNavigate } from "react-router-dom";
import {
  CalendarCheck,
  ChevronDown,
  Folder,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { initials } from "@/data/tasks";
import { cn } from "@/lib/utils";
import SidebarNavItem from "./SidebarNavItem";

const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/projects", label: "Projects", icon: Folder, end: true },
  { to: "/tasks", label: "Tasks", icon: ListTodo, end: true },
];

export default function Sidebar() {
  const { search, setSearch, projects, sidebarOpen, setSidebarOpen } =
    useWorkspace();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.name || "TaskFlow user";
  const displayEmail = user?.email || "";
  const recentProjects = projects.slice(0, 5);

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    logout();
    closeSidebar();
    navigate("/login");
  };

  return (
    <>
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-[#25262b]/20 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      <aside
        id="taskflow-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[236px] shrink-0 flex-col border-r border-[#e4e5e8] bg-white p-3 transition-transform duration-200 ease-out lg:static lg:z-auto lg:w-[224px] lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="mb-3 flex items-center justify-between">
          <Link
            to="/"
            onClick={closeSidebar}
            className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
            aria-label="TaskFlow dashboard"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#6c63d9] text-[11px] font-bold text-white shadow-sm">
              T
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold tracking-[-0.01em] text-[#25262b]">
                TaskFlow
              </span>
              <span className="block text-[8.5px] leading-tight text-[#92949b]">
                Project workspace
              </span>
            </span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="h-5 w-5 lg:hidden"
            onClick={closeSidebar}
            aria-label="Close navigation"
          >
            <X className="h-3 w-3" strokeWidth={2} />
          </Button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Account menu for ${displayName}`}
              className="flex w-full items-center gap-2 rounded-lg border border-[#e4e5e8] bg-white p-1.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150 hover:bg-[#fafafb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-[#6c63d9] text-[9px] font-semibold tracking-[0.02em] text-white">
                {initials(displayName)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[10.5px] font-semibold leading-tight text-[#25262b]">
                  {displayName}
                </span>
                <span className="mt-0.5 block truncate text-[8px] leading-tight text-[#92949b]">
                  {displayEmail}
                </span>
              </span>
              <ChevronDown
                className="h-3 w-3 shrink-0 text-[#a0a2a9]"
                strokeWidth={1.8}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[208px]">
            <DropdownMenuLabel>Signed in</DropdownMenuLabel>
            <div className="px-2 pb-1.5">
              <p className="text-[10px] font-medium text-[#25262b]">
                {displayName}
              </p>
              <p className="truncate text-[9px] text-[#92949b]">
                {displayEmail}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleLogout}>
              <LogOut className="h-3 w-3" strokeWidth={1.8} />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute left-[7px] top-1/2 h-3 w-3 -translate-y-1/2 text-[#a4a6ad]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects, tasks"
            aria-label="Search projects and tasks"
            className={cn(
              "h-[28px] pl-[21px] text-[9.5px] placeholder:text-[9.5px] placeholder:text-[#a4a6ad]",
              search ? "pr-6" : "pr-2"
            )}
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-sm text-[#a0a2a9] transition-colors hover:bg-[#efeff1] hover:text-[#5c5f66]"
            >
              <X className="h-2.5 w-2.5" strokeWidth={2.2} />
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-0.5 taskflow-scroll">
          <p className="px-2 pb-1 text-[8.5px] font-medium uppercase tracking-[0.06em] text-[#a4a6ad]">
            Workspace
          </p>
          <nav aria-label="Main menu" className="space-y-0.5">
            {navigation.map((item) => (
              <SidebarNavItem
                key={item.to}
                to={item.to}
                end={item.end}
                icon={item.icon}
                label={item.label}
                onClick={closeSidebar}
              />
            ))}
          </nav>

          <Separator className="my-2.5 bg-[#f0f0f1]" />

          <div className="flex items-center justify-between px-2 pb-1">
            <p className="text-[8.5px] font-medium uppercase tracking-[0.06em] text-[#a4a6ad]">
              Projects
            </p>
            <Link
              to="/projects?new=1"
              onClick={closeSidebar}
              aria-label="Create project"
              className="flex h-4 w-4 items-center justify-center rounded text-[#a0a2a9] transition-colors hover:bg-[#f4f4f5] hover:text-[#4f48ae]"
            >
              <Plus className="h-3 w-3" strokeWidth={2} />
            </Link>
          </div>
          <nav aria-label="Projects" className="space-y-0.5">
            {recentProjects.length > 0 ? (
              recentProjects.map((project) => (
                <SidebarNavItem
                  key={project.id}
                  to={`/projects/${project.id}`}
                  icon={Folder}
                  label={project.name}
                  trailing={
                    project.task_count > 0 ? (
                      <span className="text-[8.5px] text-[#b3b5bb]">
                        {project.done_count}/{project.task_count}
                      </span>
                    ) : null
                  }
                  onClick={closeSidebar}
                  className="h-[27px] text-[10.5px]"
                />
              ))
            ) : (
              <p className="px-2 py-1 text-[9px] leading-relaxed text-[#b3b5bb]">
                No projects yet.
              </p>
            )}
          </nav>
        </div>

        <div className="mt-2 shrink-0 space-y-0.5 border-t border-[#f0f0f1] pt-2">
          <SidebarNavItem
            icon={CalendarCheck}
            label="New task"
            onClick={() => {
              closeSidebar();
              navigate("/tasks?new=1");
            }}
            className="h-[29px]"
          />
          <SidebarNavItem
            icon={Folder}
            label="New project"
            onClick={() => {
              closeSidebar();
              navigate("/projects?new=1");
            }}
            className="h-[29px]"
          />
        </div>
      </aside>
    </>
  );
}
