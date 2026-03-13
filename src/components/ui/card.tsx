import { cn } from "@/lib/cn";
import { PropsWithChildren } from "react";

export function Card({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm shadow-[0_0_30px_rgba(0,0,0,0.8)]",
        "hover:border-neonCyan/60 hover:shadow-neon-soft transition-colors duration-200",
        className
      )}
    >
      <div className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-br from-neonCyan/10 via-transparent to-neonViolet/15" />
      <div className="relative p-5">{children}</div>
    </div>
  );
}

export function CardTitle({ children }: PropsWithChildren) {
  return <h3 className="text-lg font-semibold mb-2">{children}</h3>;
}

export function CardSubtitle({ children }: PropsWithChildren) {
  return <p className="text-sm text-gray-300 mb-1">{children}</p>;
}

export function CardFooter({ children }: PropsWithChildren) {
  return <div className="mt-4 flex items-center justify-between gap-3">{children}</div>;
}
