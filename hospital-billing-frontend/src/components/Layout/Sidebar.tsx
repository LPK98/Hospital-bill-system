import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  ClipboardList,
  Receipt,
  ChevronLeft,
  ChevronRight,
  Heart,
  UserCircle,
  LucideIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  roles: string[]; // which roles can see this item
}

const allNavItems: NavItem[] = [
  // Admin / Receptionist dashboard
  {
    to: "/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["admin", "receptionist"],
  },
  {
    to: "/patients",
    icon: Users,
    label: "Patients",
    roles: ["admin", "receptionist", "doctor"],
  },
  {
    to: "/doctors",
    icon: Stethoscope,
    label: "Doctors",
    roles: ["admin", "receptionist"],
  },
  {
    to: "/services",
    icon: ClipboardList,
    label: "Services",
    roles: ["admin", "receptionist", "doctor"],
  },
  {
    to: "/billing",
    icon: Receipt,
    label: "Billing",
    roles: ["admin", "receptionist", "doctor"],
  },
  // Doctor dashboard
  {
    to: "/doctor/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["doctor"],
  },
  {
    to: "/doctor/my-patients",
    icon: Users,
    label: "My Patients",
    roles: ["doctor"],
  },
  {
    to: "/doctor/my-bills",
    icon: Receipt,
    label: "My Bills",
    roles: ["doctor"],
  },
  // Patient dashboard
  {
    to: "/patient/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["patient"],
  },
  {
    to: "/patient/profile",
    icon: UserCircle,
    label: "My Profile",
    roles: ["patient"],
  },
  {
    to: "/patient/bills",
    icon: Receipt,
    label: "My Bills",
    roles: ["patient"],
  },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user } = useAuth();
  const role = user?.role || "receptionist";
  const navItems = allNavItems.filter((item) => item.roles.includes(role));
  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-gradient-to-b from-blue-900 to-blue-800 text-white transition-all duration-300 z-30 flex flex-col ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-blue-700">
        <Heart className="h-8 w-8 text-red-400 shrink-0" />
        {!collapsed && (
          <div>
            <h1 className="text-xl font-bold tracking-tight">MediBill</h1>
            <p className="text-xs text-blue-300">Hospital Billing</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.label === "Dashboard"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? "bg-blue-700 text-white shadow-lg"
                  : "text-blue-200 hover:bg-blue-700/50 hover:text-white"
              } ${collapsed ? "justify-center" : ""}`
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && (
              <span className="text-sm font-medium">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center py-3 border-t border-blue-700 hover:bg-blue-700/50 transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="h-5 w-5" />
        ) : (
          <ChevronLeft className="h-5 w-5" />
        )}
      </button>
    </aside>
  );
}
