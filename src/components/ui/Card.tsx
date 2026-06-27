import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
}

const paddingClasses = { none: "", sm: "p-4", md: "p-6", lg: "p-8" };

export function Card({ children, className, padding = "md", hover = false }: CardProps) {
  return (
    <div className={cn(
      "bg-white rounded-2xl border border-gray-100 shadow-sm",
      hover && "hover:shadow-md hover:-translate-y-0.5 transition-all duration-300",
      paddingClasses[padding],
      className
    )}>
      {children}
    </div>
  );
}
