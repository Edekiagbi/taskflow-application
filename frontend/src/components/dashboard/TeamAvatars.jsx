import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { teamById } from "@/data/workspace";
import { cn } from "@/lib/utils";

export default function TeamAvatars({
  memberIds = [],
  visible = 3,
  size = "md",
  showExtra = true,
  className,
}) {
  const members = memberIds.map((id) => teamById[id]).filter(Boolean);
  const shown = members.slice(0, visible);
  const extra = members.length - shown.length;
  const sizeClass = size === "sm" ? "h-[18px] w-[18px]" : "h-5 w-5";

  return (
    <div className={cn("flex items-center", className)}>
      <div className="flex items-center -space-x-1.5">
        {shown.map((member) => (
          <Tooltip key={member.id}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={`${member.name}, ${member.role}`}
                className="rounded-full transition-transform duration-150 hover:z-10 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1"
              >
                <Avatar
                  className={cn(
                    sizeClass,
                    "border-2 border-white shadow-[0_1px_2px_rgba(0,0,0,0.10)]"
                  )}
                >
                  <AvatarImage src={member.image} alt={member.name} />
                  <AvatarFallback>{member.initials}</AvatarFallback>
                </Avatar>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium">{member.name}</p>
              <p className="text-white/65">{member.role}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      {showExtra && extra > 0 ? (
        <Badge
          variant="outline"
          className="ml-1.5 h-[18px] border-[#e4e5e8] bg-[#f6f6f7] px-1.5 text-[8.5px] font-medium text-[#5c5f66]"
          title={`${extra} more team members`}
        >
          +{extra} People
        </Badge>
      ) : null}
    </div>
  );
}
