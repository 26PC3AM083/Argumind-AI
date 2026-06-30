import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  message,
  ctaLabel,
  ctaTo,
  hint,
}: {
  icon?: LucideIcon;
  title: string;
  message: string;
  ctaLabel?: string;
  ctaTo?: string;
  hint?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass relative overflow-hidden rounded-3xl p-10 text-center shadow-soft"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -left-10 top-10 h-40 w-40 rounded-full gradient-primary blur-3xl animate-pulse-glow" />
        <div className="absolute -right-10 bottom-0 h-40 w-40 rounded-full gradient-primary blur-3xl animate-pulse-glow" />
      </div>
      <div className="relative">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto grid h-16 w-16 place-items-center rounded-2xl gradient-primary shadow-glow"
        >
          <Icon className="h-7 w-7 text-primary-foreground" />
        </motion.div>
        <h3 className="mt-5 font-display text-xl font-bold">{title}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
        {hint && (
          <p className="mx-auto mt-2 max-w-md text-xs text-muted-foreground/80 italic">{hint}</p>
        )}
        {ctaLabel && ctaTo && (
          <Button
            asChild
            className="mt-6 rounded-full gradient-primary text-primary-foreground shadow-glow"
          >
            <Link to={ctaTo as never}>{ctaLabel}</Link>
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export function Shimmer({ className = "" }: { className?: string }) {
  return <div className={`shimmer rounded-2xl ${className}`} />;
}

export function ThinkingDots() {
  return (
    <div className="inline-flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-2 w-2 rounded-full bg-primary"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}
