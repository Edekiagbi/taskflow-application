import { useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Menu,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useWorkspace } from "@/context/WorkspaceContext";
import { filterOptions, phases, viewOptions } from "@/data/workspace";
import { cn } from "@/lib/utils";

export default function ProjectHeader() {
  const {
    search,
    setSearch,
    activeView,
    setActiveView,
    activeFilters,
    toggleFilter,
    resetFilters,
    sidebarOpen,
    setSidebarOpen,
  } = useWorkspace();
  const [searchOpen, setSearchOpen] = useState(false);

  const counts = useMemo(
    () =>
      phases
        .flatMap((phase) => phase.tasks)
        .reduce((accumulator, task) => {
          accumulator[task.color] = (accumulator[task.color] || 0) + 1;
          return accumulator;
        }, {}),
    []
  );

  const filtersChanged = activeFilters.length !== filterOptions.length;

  return (
    <header className="sticky top-0 z-20 border-b border-[#ececef] bg-white/95 px-3.5 py-2 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-5 w-5 shrink-0 lg:hidden"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          aria-expanded={sidebarOpen}
          aria-controls="taskflow-sidebar"
        >
          <Menu className="h-[13px] w-[13px]" strokeWidth={1.8} />
        </Button>

        <div className="flex min-w-0 items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="h-5 w-5 shrink-0 rounded-full p-0 text-[#8b8d94]"
                aria-label="Previous project"
              >
                <ChevronLeft className="h-[10px] w-[10px]" strokeWidth={2} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Previous project</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="h-5 w-5 shrink-0 rounded-full p-0 text-[#8b8d94]"
                aria-label="Next project"
              >
                <ChevronRight className="h-[10px] w-[10px]" strokeWidth={2} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Next project</TooltipContent>
          </Tooltip>

          <span
            className="mx-1 hidden h-3 w-px bg-[#ececef] sm:block"
            aria-hidden="true"
          />

          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex items-center gap-1 text-[10px]">
              <li className="text-[#92949b]">Projects</li>
              <li className="text-[#c5c6cb]" aria-hidden="true">
                /
              </li>
              <li className="text-[#92949b]">V3</li>
              <li className="text-[#c5c6cb]" aria-hidden="true">
                /
              </li>
              <li className="truncate font-medium text-[#25262b]">
                Product Design
              </li>
            </ol>
          </nav>
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-1.5 sm:ml-auto sm:w-auto">
          <Popover>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="relative h-6 w-6"
                    aria-label="Filter tasks"
                  >
                    <Filter className="h-[13px] w-[13px]" strokeWidth={1.8} />
                    {filtersChanged ? (
                      <span className="absolute right-[3px] top-[3px] h-1.5 w-1.5 rounded-full bg-[#6c63d9] ring-2 ring-white" />
                    ) : null}
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent>Filter tasks</TooltipContent>
            </Tooltip>
            <PopoverContent align="end" className="w-[236px] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-semibold text-[#25262b]">
                  Filter tasks
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[9px] font-medium text-[#6c63d9] transition-colors hover:text-[#4f48ae]"
                >
                  Reset
                </button>
              </div>
              <p className="mt-0.5 text-[9px] text-[#92949b]">
                Show tasks by timeline status
              </p>
              <div className="mt-2 space-y-0.5">
                {filterOptions.map((option) => {
                  const checked = activeFilters.includes(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleFilter(option.id)}
                      className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors duration-150 hover:bg-[#f6f6f7]"
                    >
                      <span
                        className={cn(
                          "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                          checked
                            ? "border-[#6c63d9] bg-[#6c63d9] text-white"
                            : "border-[#d9dade] bg-white"
                        )}
                      >
                        {checked ? (
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        ) : null}
                      </span>
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: option.color }}
                      />
                      <span className="flex-1 text-[10px] text-[#3f4147]">
                        {option.label}
                      </span>
                      <span className="text-[8.5px] text-[#b3b5bb]">
                        {counts[option.id] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 border-t border-[#f0f0f1] pt-2 text-[8.5px] text-[#a0a2a9]">
                {activeFilters.length} of {filterOptions.length} statuses shown
              </div>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setSearchOpen((current) => !current)}
                aria-label="Search tasks"
                aria-expanded={searchOpen}
              >
                <Search className="h-[13px] w-[13px]" strokeWidth={1.8} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Search tasks</TooltipContent>
          </Tooltip>

          {searchOpen || search ? (
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a4a6ad]"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setSearchOpen(false);
                    setSearch("");
                  }
                }}
                placeholder="Search tasks..."
                aria-label="Search tasks"
                autoFocus
                className="h-6 w-[136px] pl-6 pr-6 text-[10px] sm:w-[160px]"
              />
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSearchOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-sm text-[#a0a2a9] transition-colors hover:bg-[#efeff1] hover:text-[#5c5f66]"
              >
                <X className="h-2.5 w-2.5" strokeWidth={2.2} />
              </button>
            </div>
          ) : null}

          <div
            className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[7px] border border-[#e4e5e8] bg-[#f6f6f7] p-[2px] taskflow-scroll"
            role="group"
            aria-label="Project view"
          >
            {viewOptions.map((view) => {
              const active = activeView === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveView(view)}
                  aria-pressed={active}
                  className={cn(
                    "h-[22px] shrink-0 rounded-[5px] border px-1.5 text-[9.5px] transition-colors duration-150",
                    active
                      ? "border-[#e4e5e8] bg-white font-medium text-[#25262b] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                      : "border-transparent text-[#7b7d84] hover:text-[#25262b]"
                  )}
                >
                  {view}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
