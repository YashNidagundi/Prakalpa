import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

const sizeClasses = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-3xl",
  xl: "text-4xl",
};

export function Logo({ className, size = "md", showText = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className={cn("font-bold text-primary", sizeClasses[size])}>
        {"<>"}
      </span>
      {showText && (
        <span className={cn("font-bold text-foreground", sizeClasses[size])}>
          Prakalpa
        </span>
      )}
    </div>
  );
}
