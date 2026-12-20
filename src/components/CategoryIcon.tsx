import {
  Ban,
  Bug,
  CircleHelp,
  Construction,
  Droplet,
  Droplets,
  Lightbulb,
  TrafficCone,
  Trash2,
  TreePine,
  Waves,
  Zap,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";

function PumpIcon(props: LucideProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 21h16" />
      <path d="M10.5 21V9h3v12" />
      <path d="M8 9V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V9z" />
      <path d="M16 6l6 3.5" />
      <path d="M8 7L4.5 8.5V11" />
    </svg>
  );
}

function CattleIcon(props: LucideProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 10.5A3.5 3.5 0 0 1 7.5 7H14a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H7.5A3.5 3.5 0 0 1 4 12.5z" />
      <path d="M17 8.5V6.5A2 2 0 0 1 19 4.5h1A2 2 0 0 1 22 6.5v2a2 2 0 0 1-2 2h-3" />
      <path d="M18.5 4.5L17.5 2M21 4.5L22 2" />
      <path d="M6.5 16v4.5M9.5 16v4.5M13 16v4.5M15.5 16v4.5" />
      <path d="M4 11.5Q2 13 3 16" />
    </svg>
  );
}

const ICONS: Record<string, ComponentType<LucideProps>> = {
  construction: Construction,
  "trash-2": Trash2,
  droplets: Droplets,
  waves: Waves,
  droplet: Droplet,
  lightbulb: Lightbulb,
  zap: Zap,
  ban: Ban,
  "tree-pine": TreePine,
  bug: Bug,
  "traffic-cone": TrafficCone,
  "circle-help": CircleHelp,
  pump: PumpIcon,
  cattle: CattleIcon,
};

export function CategoryIcon({ icon, className = "h-5 w-5" }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? CircleHelp;
  return <Icon className={className} aria-hidden="true" />;
}
