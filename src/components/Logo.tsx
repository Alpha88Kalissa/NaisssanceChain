import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  withText?: boolean;
}

const sizes = { sm: "h-8 w-8", md: "h-10 w-10", lg: "h-14 w-14" };
const textSizes = { sm: "text-base", md: "text-lg", lg: "text-2xl" };

export function Logo({ className, size = "md", variant = "dark", withText = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img src={logo} alt="NaissanceChain" className={cn(sizes[size], "object-contain")} />
      {withText && (
        <span className={cn("font-extrabold tracking-tight", textSizes[size], variant === "light" ? "text-white" : "text-foreground")}>
          NaissanceChain
        </span>
      )}
    </div>
  );
}