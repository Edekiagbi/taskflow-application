import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
}) {
  const { sidebarOpen, setSidebarOpen } = useWorkspace();

  return (
    <header className="sticky top-0 z-20 border-b border-[#ececef] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0 lg:hidden"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          aria-expanded={sidebarOpen}
          aria-controls="taskflow-sidebar"
        >
          <Menu className="h-[14px] w-[14px]" strokeWidth={1.8} />
        </Button>

        <div className="min-w-0 flex-1">
          {eyebrow ? (
            <p className="text-[8.5px] font-medium uppercase tracking-[0.09em] text-[#a0a2a9]">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="truncate text-[16px] font-semibold tracking-[-0.015em] text-[#25262b]">
            {title}
          </h1>
          {description ? (
            <p className="mt-0.5 truncate text-[10px] text-[#92949b]">
              {description}
            </p>
          ) : null}
        </div>

        {actions ? (
          <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
        ) : null}
      </div>
      {children ? (
        <div className="w-full border-t border-[#f4f4f5] px-4 py-2 sm:px-6">
          {children}
        </div>
      ) : null}
    </header>
  );
}
