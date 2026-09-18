import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Brain,
  MessageSquare,
  Gavel,
  Activity,
  Sparkles,
  Briefcase,
  Mic,
  ArrowRight,
  PlayCircle,
  Star,
  Check,
  Quote,
} from "lucide-react";
import heroBrain from "@/assets/hero-brain.jpg";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SiteNav } from "@/components/site-nav";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ArguMind AI — Train Your Mind. Master Every Argument." },
      {
        name: "description",
        content:
          "AI coaching for debate, interviews, public speaking, communication and critical thinking. Improve every day with personalized AI feedback.",
      },
      { property: "og:title", content: "ArguMind AI" },
      {
        property: "og:description",
        content:
          "Train Your Mind. Master Every Argument. AI coaching for debate, interviews and public speaking.",
      },
    ],
  }),
  component: LandingPage,
});

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <SiteNav />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative gradient-hero">
      {/* floating shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-float absolute -left-20 top-32 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div
          className="animate-float absolute right-0 top-10 h-96 w-96 rounded-full bg-[color:var(--primary-glow)]/25 blur-3xl"
          style={{ animationDelay: "-2s" }}
        />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center md:text-left"
        >
          <div className="mx-auto inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs font-medium text-muted-foreground md:mx-0">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Personal AI coach for communication
          </div>
          <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
            Train your mind.
            <br />
            <span className="gradient-text">Master every argument.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg md:mx-0">
            Become a sharper communicator, think critically, win debates, crack
            interviews, and improve public speaking — all with AI coaching.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-start md:justify-start">
            <Button
              asChild
              size="lg"
              className="rounded-full gradient-primary px-7 text-base text-primary-foreground shadow-glow hover:opacity-95"
            >
              <Link to="/dashboard">
                Start Free <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-2 px-6 text-base"
            >
              <PlayCircle className="mr-1 h-5 w-5" /> Watch Demo
            </Button>
          </div>
          <div className="mt-6 flex items-center justify-center gap-3 text-xs text-muted-foreground md:justify-start">
            <div className="flex -space-x-2">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-7 w-7 rounded-full border-2 border-background gradient-primary"
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-warning text-warning" />
              ))}
              <span className="ml-1">Loved by 50,000+ learners</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="absolute -inset-6 rounded-[2rem] gradient-primary opacity-30 blur-2xl animate-pulse-glow" />
          <div className="glass-strong relative overflow-hidden rounded-3xl shadow-glow">
            <img
              src={heroBrain}
              alt="AI brain"
              width={1280}
              height={1280}
              className="aspect-square w-full object-cover"
            />
            {/* floating cards */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="absolute left-4 top-6 glass rounded-2xl px-3 py-2 text-xs font-medium shadow-soft"
            >
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
                AI Judge listening…
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="absolute bottom-5 right-5 glass rounded-2xl px-4 py-3 text-xs font-medium shadow-soft"
            >
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Clarity score
              </div>
              <div className="gradient-text text-2xl font-bold">94</div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const stats = [
  { value: "50,000+", label: "Practice Sessions" },
  { value: "98%", label: "User Satisfaction" },
  { value: "100+", label: "Debate Topics" },
  { value: "24/7", label: "AI Coach" },
];

function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <motion.div
        {...fadeUp}
        className="glass-strong grid grid-cols-2 gap-6 rounded-3xl p-8 shadow-soft md:grid-cols-4"
      >
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="gradient-text font-display text-3xl font-extrabold sm:text-4xl">
              {s.value}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

const features = [
  { icon: MessageSquare, title: "AI Debate Coach", desc: "Practice debates against AI on 100+ topics, in real time." },
  { icon: Gavel, title: "Three AI Judges", desc: "Receive professional, structured feedback from a panel." },
  { icon: Activity, title: "Communication DNA", desc: "Track how your clarity, logic and tone evolve over time." },
  { icon: Sparkles, title: "AI Mentor", desc: "Personalized coaching plans built around your goals." },
  { icon: Briefcase, title: "Interview Practice", desc: "Crack HR & technical interviews with realistic mocks." },
  { icon: Mic, title: "Public Speaking", desc: "Build the confidence to own any stage or room." },
];

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Features
        </div>
        <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
          Everything you need to <span className="gradient-text">communicate better</span>
        </h2>
        <p className="mt-4 text-muted-foreground">
          One platform. Six powerful coaches. Endless ways to grow.
        </p>
      </motion.div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
            whileHover={{ y: -6 }}
            className="glass group relative overflow-hidden rounded-3xl p-6 shadow-soft transition-shadow hover:shadow-glow"
          >
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full gradient-primary opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-30" />
            <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-primary shadow-glow">
              <f.icon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h3 className="mt-5 font-display text-xl font-bold">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {f.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const steps = [
  { n: "01", title: "Choose your skill", desc: "Pick what you want to master — debate, interview, speaking and more." },
  { n: "02", title: "Practice with AI", desc: "Train against an adaptive AI opponent or mock interviewer." },
  { n: "03", title: "Receive AI feedback", desc: "Three judges score your logic, clarity and persuasion." },
  { n: "04", title: "Improve every day", desc: "Track XP, streaks and your Communication DNA over time." },
];

function HowItWorks() {
  return (
    <section id="how" className="relative gradient-mesh">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            How it works
          </div>
          <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
            Four steps to a <span className="gradient-text">stronger mind</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass-strong relative rounded-3xl p-6 shadow-soft"
            >
              <div className="gradient-text font-display text-4xl font-extrabold">
                {s.n}
              </div>
              <h3 className="mt-3 font-display text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  {
    quote:
      "I cracked my dream placement after 3 weeks on ArguMind. The mock interviews are eerily realistic.",
    name: "Ananya R.",
    role: "Final-year student",
  },
  {
    quote:
      "My students went from shy to articulate in a semester. The judge feedback is what makes it click.",
    name: "Dr. Mehta",
    role: "Communication Professor",
  },
  {
    quote:
      "We started screening candidates who train on ArguMind. Their structure and clarity stand out.",
    name: "Priya S.",
    role: "Senior HR Recruiter",
  },
  {
    quote:
      "I won three intercollegiate debates last semester. The Communication DNA report is gold.",
    name: "Rohan K.",
    role: "Debate Champion",
  },
];

function Testimonials() {
  return (
    <section id="testimonials" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Loved by learners
        </div>
        <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
          Real growth. <span className="gradient-text">Real stories.</span>
        </h2>
      </motion.div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="glass rounded-3xl p-7 shadow-soft"
          >
            <Quote className="h-7 w-7 text-primary" />
            <p className="mt-4 text-lg leading-relaxed">{t.quote}</p>
            <div className="mt-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full gradient-primary shadow-glow" />
              <div>
                <div className="font-semibold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "What is ArguMind AI?",
    a: "An AI-powered platform that coaches you in debate, communication, public speaking, interviews and critical thinking — and tracks your growth over time.",
  },
  {
    q: "How does AI coaching work?",
    a: "You pick a skill and a scenario. The AI plays the opponent or interviewer, then three AI judges score your response on clarity, logic and persuasion.",
  },
  {
    q: "Can I use it for interviews?",
    a: "Yes — Interview Practice includes HR, behavioral, and case-style mocks with personalized feedback.",
  },
  {
    q: "Is it free?",
    a: "You can start completely free. Premium plans unlock advanced judges, unlimited sessions and analytics.",
  },
  {
    q: "Can schools use it?",
    a: "Absolutely. We offer institutional plans with cohort dashboards and instructor tools.",
  },
];

function FAQ() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-20 md:py-28">
      <motion.div {...fadeUp} className="text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          FAQ
        </div>
        <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
          Questions, <span className="gradient-text">answered</span>
        </h2>
      </motion.div>

      <motion.div {...fadeUp} className="mt-10">
        <Accordion type="single" collapsible className="glass-strong rounded-3xl p-2 shadow-soft">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-b last:border-0">
              <AccordionTrigger className="px-4 text-left text-base font-semibold">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="px-4 text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </motion.div>
    </section>
  );
}

function CTA() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <motion.div
        {...fadeUp}
        className="relative overflow-hidden rounded-[2rem] gradient-primary p-10 text-center text-primary-foreground shadow-glow md:p-16"
      >
        <div className="absolute -left-10 -top-10 h-60 w-60 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute -bottom-12 -right-12 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <h2 className="relative font-display text-4xl font-extrabold sm:text-5xl">
          Ready to become unstoppable?
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-base opacity-90">
          Join 50,000+ learners training their minds with ArguMind AI.
        </p>
        <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-white px-7 text-base text-primary hover:bg-white/95"
          >
            <Link to="/dashboard">
                Start Free <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-sm opacity-90">
            <Check className="h-4 w-4" /> No credit card required
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-background/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold">
              ArguMind <span className="gradient-text">AI</span>
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Train your mind. Master every argument.
          </p>
        </div>
        <div>
          <div className="text-sm font-semibold">Product</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="#features" className="hover:text-foreground">Features</a></li>
            <li><a href="#how" className="hover:text-foreground">How it works</a></li>
            <li><a href="#faq" className="hover:text-foreground">FAQ</a></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold">Company</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-foreground">About</a></li>
            <li><a href="#" className="hover:text-foreground">Privacy</a></li>
            <li><a href="#" className="hover:text-foreground">Terms</a></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold">Get started</div>
          <p className="mt-3 text-sm text-muted-foreground">
            Free forever. Upgrade when you're ready.
          </p>
          <Button asChild className="mt-3 rounded-full gradient-primary text-primary-foreground shadow-glow">
            <Link to="/dashboard">Start now</Link>
          </Button>
        </div>
      </div>
      <div className="border-t py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ArguMind AI. All rights reserved.
      </div>
    </footer>
  );
}
