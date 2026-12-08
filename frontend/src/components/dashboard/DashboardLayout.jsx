import { ScrollArea } from "@/components/ui/scroll-area";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-white">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#fafafb]">
        <ScrollArea className="main-scroll h-full flex-1" type="auto">
          <div className="min-h-full w-full min-w-0">{children}</div>
        </ScrollArea>
      </main>
    </div>
  );
}
