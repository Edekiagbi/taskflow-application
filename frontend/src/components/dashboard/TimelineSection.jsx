import { useState } from "react";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { project } from "@/data/workspace";
import TimelineGrid from "./TimelineGrid";
import TimelineHeader from "./TimelineHeader";

export default function TimelineSection({ phase, tasks }) {
  const [range, setRange] = useState(project.dateRange);

  return (
    <section
      aria-labelledby={`${phase.id}-heading`}
      className="min-w-0 animate-fade-in space-y-1.5"
    >
      <TimelineHeader
        phase={phase}
        range={range}
        onRangeChange={setRange}
        taskCount={tasks.length}
      />
      <Card className="overflow-hidden rounded-[7px] border-[#e4e5e8] shadow-none">
        <ScrollArea className="w-full" type="auto">
          <TimelineGrid tasks={tasks} dependencies={phase.dependencies} />
        </ScrollArea>
      </Card>
    </section>
  );
}
