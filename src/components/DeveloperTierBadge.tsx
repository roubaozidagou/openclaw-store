import { Badge } from "@/components/ui/badge";
import { getTierLabel, getTierColor, getTierBgColor } from "@/lib/developer-tier";

interface DeveloperTierBadgeProps {
  tier: string | null | undefined;
  className?: string;
}

export function DeveloperTierBadge({ tier, className }: DeveloperTierBadgeProps) {
  const label = getTierLabel(tier);
  const color = getTierColor(tier);
  const bgColor = getTierBgColor(tier);

  return (
    <Badge
      className={`${bgColor} ${color} border-0 text-xs font-medium ${className ?? ""}`}
    >
      {label}
    </Badge>
  );
}
