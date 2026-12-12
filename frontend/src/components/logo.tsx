import { Factory } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-block h-10 w-10", className)} aria-hidden="true">
      <Factory className="h-10 w-10 text-navy" strokeWidth={1.9} />
      <span className="absolute -left-1 top-0 h-6 w-6 rounded-full border-[3px] border-orange border-b-transparent border-r-transparent" />
    </span>
  );
}
