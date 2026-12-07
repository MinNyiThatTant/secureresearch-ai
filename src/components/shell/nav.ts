import {
  LayoutDashboard,
  Sparkles,
  Search,
  Library,
  FlaskConical,
  Network,
  Terminal,
  BarChart3,
  PenLine,
  BookMarked,
  MapPin,
  FolderKanban,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  group: string;
  badge?: string;
  description: string;
};

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, group: "Overview", description: "Research command centre" },
  { href: "/projects", label: "My Research Projects", icon: FolderKanban, group: "Overview", description: "All projects and progress" },
  { href: "/idea-generator", label: "Research Idea Generator", icon: Sparkles, group: "Discovery", description: "Constraint-aware idea synthesis" },
  { href: "/gap-finder", label: "Research Gap Finder", icon: Search, group: "Discovery", description: "Evidence-backed gap analysis" },
  { href: "/related-work", label: "Related Work Explorer", icon: Library, group: "Discovery", description: "Verified scholarly corpus" },
  { href: "/contribution", label: "Contribution Lab", icon: FlaskConical, group: "Development", description: "Defensible novelty" },
  { href: "/methodology", label: "Methodology Designer", icon: Network, group: "Development", description: "Design, diagrams, statistics" },
  { href: "/implementation", label: "Implementation Lab", icon: Terminal, group: "Development", description: "Build and run experiments" },
  { href: "/experiments", label: "Experiment & Results", icon: BarChart3, group: "Delivery", description: "Record and compare runs" },
  { href: "/writing", label: "Paper Writing Studio", icon: PenLine, group: "Delivery", description: "Draft and export" },
  { href: "/references", label: "References Manager", icon: BookMarked, group: "Delivery", description: "BibTeX and citations" },
  { href: "/myanmar", label: "Myanmar Opportunities", icon: MapPin, group: "Context", description: "Local constraints, real problems" },
  { href: "/settings", label: "Settings", icon: Settings, group: "Context", description: "Account and preferences" },
];

export const NAV_GROUPS = ["Overview", "Discovery", "Development", "Delivery", "Context"];
