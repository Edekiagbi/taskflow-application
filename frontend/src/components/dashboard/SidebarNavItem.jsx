import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const baseClass =
  "group flex h-[30px] w-full items-center gap-2 rounded-lg px-2 text-left text-[11px] transition-colors duration-150";
const activeClass =
  "border border-[#e4e5e8] bg-[#f4f4f5] font-medium text-[#25262b] shadow-[0_1px_1px_rgba(0,0,0,0.02)]";
const idleClass =
  "border border-transparent text-[#5c5f66] hover:bg-[#f6f6f7] hover:text-[#25262b]";

function ItemContent({ icon: Icon, label, active, trailing }) {
  return (
    <>
      {Icon ? (
        <Icon
          className={cn(
            "h-[14px] w-[14px] shrink-0 transition-colors",
            active ? "text-[#4f48ae]" : "text-[#8b8d94] group-hover:text-[#5c5f66]"
          )}
          strokeWidth={1.7}
          aria-hidden="true"
        />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </>
  );
}

export default function SidebarNavItem({
  icon,
  label,
  to,
  end,
  active = false,
  onClick,
  trailing,
  className,
}) {
  if (to) {
    return (
      <NavLink
        to={to}
        end={end}
        onClick={onClick}
        className={({ isActive }) =>
          cn(baseClass, isActive ? activeClass : idleClass, className)
        }
      >
        {({ isActive }) => (
          <ItemContent
            icon={icon}
            label={label}
            active={isActive}
            trailing={trailing}
          />
        )}
      </NavLink>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(baseClass, active ? activeClass : idleClass, className)}
    >
      <ItemContent icon={icon} label={label} active={active} trailing={trailing} />
    </button>
  );
}
