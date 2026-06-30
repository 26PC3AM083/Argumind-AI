import { motion } from "framer-motion";
import { forwardRef } from "react";
import { Award, QrCode } from "lucide-react";

export type CertificateData = {
  recipient: string;
  title: string;
  subtitle?: string;
  score?: number;
  date: string;
  serial: string;
};

export const Certificate = forwardRef<HTMLDivElement, { data: CertificateData }>(
  ({ data }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-background via-background to-primary/5 p-10 shadow-glow"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute -left-10 -top-10 h-60 w-60 rounded-full gradient-primary blur-3xl" />
          <div className="absolute -bottom-10 -right-10 h-60 w-60 rounded-full gradient-primary blur-3xl" />
        </div>

        <div className="relative flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-xl gradient-primary shadow-glow">
              <Award className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold">
              ArguMind <span className="gradient-text">AI</span>
            </span>
          </div>

          <div className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            Certificate of Achievement
          </div>

          <h2 className="mt-3 font-display text-4xl font-extrabold gradient-text">
            {data.title}
          </h2>
          {data.subtitle && (
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">{data.subtitle}</p>
          )}

          <div className="mt-8 text-sm uppercase tracking-widest text-muted-foreground">
            Awarded to
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{data.recipient}</div>

          {typeof data.score === "number" && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
              Overall score · {data.score}/100
            </div>
          )}

          <div className="mt-10 grid w-full grid-cols-3 items-end gap-6 text-left">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Date
              </div>
              <div className="mt-1 font-medium">{data.date}</div>
            </div>
            <div className="text-center">
              <div className="font-display text-xl italic gradient-text">ArguMind AI</div>
              <div className="mt-1 border-t border-border pt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                AI Signature
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="grid h-16 w-16 place-items-center rounded-lg border border-border bg-card">
                <QrCode className="h-12 w-12 text-foreground" />
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                #{data.serial}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  },
);
Certificate.displayName = "Certificate";
