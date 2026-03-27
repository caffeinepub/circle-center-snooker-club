import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Armchair,
  CalendarDays,
  Check,
  ChevronRight,
  Circle,
  Clock,
  Facebook,
  Instagram,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Shield,
  Target,
  Trophy,
  Twitter,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Status } from "./backend";
import type { Booking, ContactInfo, PricingPlan } from "./backend";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

// ─── Types ───────────────────────────────────────────────────────────────────

const FALLBACK_PRICING: PricingPlan[] = [
  {
    id: 1n,
    name: "Day Pass",
    price: 15n,
    period: "day",
    features: [
      "Access to all 8 tables",
      "Cue & equipment provided",
      "Lounge access",
      "No reservation needed",
    ],
  },
  {
    id: 2n,
    name: "Silver Member",
    price: 49n,
    period: "month",
    features: [
      "Unlimited table time",
      "Priority booking",
      "10% bar discount",
      "Guest passes x2",
      "Newsletter & events",
    ],
  },
  {
    id: 3n,
    name: "Gold Member",
    price: 89n,
    period: "month",
    features: [
      "VIP table access",
      "Expert coaching sessions",
      "20% bar discount",
      "Unlimited guest passes",
      "Tournament entry included",
      "Dedicated locker",
    ],
  },
];

const FALLBACK_CONTACT: ContactInfo = {
  address: "123 Snooker Street, Mayfair, London W1K 5AB",
  phone: "+44 20 1234 5678",
  email: "info@circlecenter.co.uk",
  hours: "Mon–Sun: 10:00 AM – 11:00 PM",
};

const TIME_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
  "7:00 PM",
  "8:00 PM",
  "9:00 PM",
  "10:00 PM",
];

const GALLERY_ITEMS = [
  {
    label: "Main Hall",
    description: "8 professional tournament tables",
    img: "/assets/generated/snooker-hero.dim_1400x700.jpg",
  },
  {
    label: "VIP Room",
    description: "Exclusive private tables for members",
    img: "/assets/generated/snooker-lounge.dim_600x400.jpg",
  },
  {
    label: "Tournament Area",
    description: "Where champions are made",
    img: "/assets/generated/snooker-table.dim_600x400.jpg",
  },
  {
    label: "Cue Lounge",
    description: "Premium cues & accessories",
    img: "/assets/generated/snooker-cues.dim_600x400.jpg",
  },
  {
    label: "Members Bar",
    description: "Relax with drinks between frames",
    img: "/assets/generated/snooker-lounge.dim_600x400.jpg",
  },
  {
    label: "Practice Zone",
    description: "Hone your technique daily",
    img: "/assets/generated/snooker-table.dim_600x400.jpg",
  },
];

// ─── Hook: Intersection Observer for scroll animations ───────────────────────

function useFadeIn() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("visible");
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "GALLERY", href: "#gallery" },
  { label: "PRICING", href: "#pricing" },
  { label: "BOOK NOW", href: "#booking" },
  { label: "ADMIN", href: "#admin" },
  { label: "CONTACT", href: "#contact" },
];

function Navigation({ activeSection }: { activeSection: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const scrollTo = useCallback((href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: "oklch(0.11 0.03 147 / 0.95)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid oklch(0.73 0.11 75 / 0.2)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <button
          type="button"
          onClick={() => scrollTo("#home")}
          className="flex items-center gap-2 group"
        >
          <div className="relative w-8 h-8">
            <Circle
              className="absolute inset-0 w-8 h-8 text-gold"
              strokeWidth={1.5}
            />
            <Circle
              className="absolute inset-2 w-4 h-4 text-gold-dark"
              strokeWidth={2}
              style={{ top: 8, left: 8 }}
            />
          </div>
          <span className="font-display text-sm tracking-widest text-foreground uppercase hidden sm:block">
            Circle Center
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-ocid={`nav.${link.label.toLowerCase().replace(" ", "_")}.link`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(link.href);
              }}
              className={`nav-link ${activeSection === link.href.slice(1) ? "active" : ""}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: auth + CTA */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => clear()}
              data-ocid="nav.logout.button"
              className="hidden sm:flex text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4 mr-1" />
              Sign Out
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => login()}
              disabled={loginStatus === "logging-in"}
              data-ocid="nav.login.button"
              className="hidden sm:flex text-muted-foreground hover:text-foreground"
            >
              <LogIn className="w-4 h-4 mr-1" />
              Sign In
            </Button>
          )}
          <Button
            onClick={() => scrollTo("#booking")}
            data-ocid="nav.book_now.primary_button"
            className="text-xs tracking-widest"
            style={{
              background: "oklch(0.73 0.11 75)",
              color: "oklch(0.12 0.03 147)",
              fontWeight: 700,
            }}
          >
            BOOK NOW
          </Button>
          <button
            type="button"
            className="lg:hidden text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            data-ocid="nav.mobile_menu.toggle"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden"
            style={{ background: "oklch(0.11 0.03 147)" }}
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(link.href);
                  }}
                  className="nav-link text-base py-1"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── Hero Section ────────────────────────────────────────────────────────────

function HeroSection() {
  const scrollTo = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('/assets/generated/snooker-hero.dim_1400x700.jpg')`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.08 0.03 147 / 0.75) 0%, oklch(0.1 0.03 147 / 0.55) 50%, oklch(0.12 0.03 147 / 0.9) 100%)",
        }}
      />

      {/* Gold line top accent */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.73 0.11 75), transparent)",
        }}
      />

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-xs tracking-[0.4em] uppercase mb-6"
          style={{ color: "oklch(0.73 0.11 75)" }}
        >
          Est. 1987 · London's Finest
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="font-display text-5xl md:text-7xl lg:text-8xl uppercase tracking-wider text-foreground mb-6"
          style={{
            lineHeight: 1.05,
            textShadow: "0 2px 40px oklch(0 0 0 / 0.6)",
          }}
        >
          Where Champions
          <br />
          <span style={{ color: "oklch(0.82 0.12 80)" }}>Play</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Eight tournament-grade tables. Expert coaching. Exclusive membership.
          Experience snooker the way it was meant to be played.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            size="lg"
            onClick={() => scrollTo("#booking")}
            data-ocid="hero.book_table.primary_button"
            className="text-sm tracking-widest px-8 h-12"
            style={{
              background: "oklch(0.73 0.11 75)",
              color: "oklch(0.12 0.03 147)",
              fontWeight: 700,
            }}
          >
            BOOK A TABLE
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => scrollTo("#about")}
            data-ocid="hero.explore.secondary_button"
            className="text-sm tracking-widest px-8 h-12"
            style={{
              borderColor: "oklch(0.73 0.11 75)",
              color: "oklch(0.73 0.11 75)",
              background: "transparent",
            }}
          >
            EXPLORE FACILITIES
          </Button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs tracking-widest text-muted-foreground">
          SCROLL
        </span>
        <div
          className="w-px h-8 animate-pulse"
          style={{ background: "oklch(0.73 0.11 75)" }}
        />
      </motion.div>
    </section>
  );
}

// ─── About / Premium Experience ──────────────────────────────────────────────

function AboutSection() {
  const ref = useFadeIn();
  const cards = [
    {
      icon: Trophy,
      title: "Professional Tables",
      desc: "Eight championship-grade Rileys tables, freshly brushed and ironed daily. Precise slate bed cushions for consistent play at every session.",
    },
    {
      icon: Target,
      title: "Expert Coaching",
      desc: "Our PGA-certified coaches offer one-to-one sessions for all skill levels. Whether you're a beginner or a seasoned player, we'll sharpen your game.",
    },
    {
      icon: Armchair,
      title: "Premium Lounge",
      desc: "Unwind in our leather-seated members' lounge. Full-service bar, private viewing screens, and the atmosphere of a true gentleman's club.",
    },
  ];

  return (
    <section
      id="about"
      className="section-fade py-24 px-4"
      ref={ref as React.RefObject<HTMLElement>}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-3"
            style={{ color: "oklch(0.73 0.11 75)" }}
          >
            THE CIRCLE CENTER DIFFERENCE
          </p>
          <h2 className="font-display text-4xl md:text-5xl uppercase tracking-wide text-foreground">
            Premium Experience
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-6"
            style={{ background: "oklch(0.73 0.11 75)" }}
          />
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              viewport={{ once: true }}
              className="card-hover rounded p-8"
              style={{
                background: "oklch(0.19 0.04 147)",
                border: "1px solid oklch(0.30 0.05 147)",
              }}
            >
              <div
                className="w-12 h-12 rounded flex items-center justify-center mb-6"
                style={{
                  background: "oklch(0.73 0.11 75 / 0.15)",
                  border: "1px solid oklch(0.73 0.11 75 / 0.4)",
                }}
              >
                <card.icon
                  className="w-5 h-5"
                  style={{ color: "oklch(0.73 0.11 75)" }}
                />
              </div>
              <h3 className="font-display text-xl uppercase tracking-wide text-foreground mb-3">
                {card.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {card.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Booking Section ─────────────────────────────────────────────────────────

function BookingSection() {
  const ref = useFadeIn();
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"book" | "lookup">("book");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResults, setLookupResults] = useState<Booking[] | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    timeSlot: "",
    duration: "",
    tableNumber: "",
    notes: "",
  });

  const createMutation = useMutation({
    mutationFn: (booking: Booking) => actor!.createBooking(booking),
    onSuccess: () => {
      toast.success(
        "Table booked successfully! We'll confirm via email shortly.",
      );
      setForm({
        name: "",
        phone: "",
        email: "",
        date: "",
        timeSlot: "",
        duration: "",
        tableNumber: "",
        notes: "",
      });
      queryClient.invalidateQueries({ queryKey: ["adminBookings"] });
    },
    onError: () => toast.error("Booking failed. Please try again."),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: bigint) => actor!.cancelBooking(id),
    onSuccess: () => {
      toast.success("Booking cancelled.");
      if (lookupEmail) handleLookup();
    },
    onError: () => toast.error("Cancellation failed."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.name ||
      !form.email ||
      !form.date ||
      !form.timeSlot ||
      !form.duration ||
      !form.tableNumber
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const booking: Booking = {
      id: 0n,
      status: Status.pending,
      name: form.name,
      phone: form.phone,
      email: form.email,
      date: BigInt(Date.now()),
      timeSlot: form.timeSlot,
      durationHours: BigInt(form.duration),
      tableNumber: BigInt(form.tableNumber),
      notes: form.notes,
    };
    createMutation.mutate(booking);
  };

  const handleLookup = async () => {
    if (!lookupEmail) return;
    setLookupLoading(true);
    try {
      const results = await actor!.getBookingsByEmail(lookupEmail);
      setLookupResults(results);
    } catch {
      toast.error("Failed to fetch bookings.");
    } finally {
      setLookupLoading(false);
    }
  };

  const statusColor = (s: Status) => {
    if (s === Status.confirmed)
      return {
        background: "oklch(0.45 0.12 147 / 0.3)",
        color: "oklch(0.75 0.15 147)",
        border: "1px solid oklch(0.55 0.12 147)",
      };
    if (s === Status.cancelled)
      return {
        background: "oklch(0.45 0.18 27 / 0.3)",
        color: "oklch(0.75 0.2 27)",
        border: "1px solid oklch(0.55 0.18 27)",
      };
    return {
      background: "oklch(0.73 0.11 75 / 0.2)",
      color: "oklch(0.82 0.12 80)",
      border: "1px solid oklch(0.73 0.11 75 / 0.5)",
    };
  };

  return (
    <section
      id="booking"
      className="section-fade py-24 px-4"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "oklch(0.16 0.038 147)" }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-3"
            style={{ color: "oklch(0.73 0.11 75)" }}
          >
            RESERVE YOUR SESSION
          </p>
          <h2 className="font-display text-4xl md:text-5xl uppercase tracking-wide text-foreground">
            Easy Table Booking
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-6"
            style={{ background: "oklch(0.73 0.11 75)" }}
          />
        </div>

        {/* Tabs */}
        <div
          className="flex gap-0 mb-8 rounded overflow-hidden"
          style={{ border: "1px solid oklch(0.30 0.05 147)" }}
        >
          <button
            type="button"
            onClick={() => setTab("book")}
            data-ocid="booking.book_tab.tab"
            className="flex-1 py-3 text-sm tracking-widest uppercase transition-colors"
            style={
              tab === "book"
                ? {
                    background: "oklch(0.73 0.11 75)",
                    color: "oklch(0.12 0.03 147)",
                    fontWeight: 700,
                  }
                : { background: "transparent", color: "oklch(0.65 0.02 147)" }
            }
          >
            Book a Table
          </button>
          <button
            type="button"
            onClick={() => setTab("lookup")}
            data-ocid="booking.lookup_tab.tab"
            className="flex-1 py-3 text-sm tracking-widest uppercase transition-colors"
            style={
              tab === "lookup"
                ? {
                    background: "oklch(0.73 0.11 75)",
                    color: "oklch(0.12 0.03 147)",
                    fontWeight: 700,
                  }
                : { background: "transparent", color: "oklch(0.65 0.02 147)" }
            }
          >
            My Bookings
          </button>
        </div>

        <AnimatePresence mode="wait">
          {tab === "book" ? (
            <motion.form
              key="book"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Full Name *
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="John Smith"
                    data-ocid="booking.name.input"
                    style={{
                      background: "oklch(0.19 0.04 147)",
                      borderColor: "oklch(0.30 0.05 147)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-phone"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Phone Number
                  </label>
                  <Input
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="+44 7700 900000"
                    data-ocid="booking.phone.input"
                    style={{
                      background: "oklch(0.19 0.04 147)",
                      borderColor: "oklch(0.30 0.05 147)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-email"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Email Address *
                  </label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="john@example.com"
                    data-ocid="booking.email.input"
                    style={{
                      background: "oklch(0.19 0.04 147)",
                      borderColor: "oklch(0.30 0.05 147)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-date"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Date *
                  </label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, date: e.target.value }))
                    }
                    data-ocid="booking.date.input"
                    style={{
                      background: "oklch(0.19 0.04 147)",
                      borderColor: "oklch(0.30 0.05 147)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-time"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Time Slot *
                  </label>
                  <Select
                    value={form.timeSlot}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, timeSlot: v }))
                    }
                  >
                    <SelectTrigger
                      data-ocid="booking.time_slot.select"
                      style={{
                        background: "oklch(0.19 0.04 147)",
                        borderColor: "oklch(0.30 0.05 147)",
                      }}
                    >
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label
                    htmlFor="booking-duration"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Duration *
                  </label>
                  <Select
                    value={form.duration}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, duration: v }))
                    }
                  >
                    <SelectTrigger
                      data-ocid="booking.duration.select"
                      style={{
                        background: "oklch(0.19 0.04 147)",
                        borderColor: "oklch(0.30 0.05 147)",
                      }}
                    >
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4].map((h) => (
                        <SelectItem key={h} value={String(h)}>
                          {h} hour{h > 1 ? "s" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label
                    htmlFor="booking-table"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Table Number *
                  </label>
                  <Select
                    value={form.tableNumber}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, tableNumber: v }))
                    }
                  >
                    <SelectTrigger
                      data-ocid="booking.table_number.select"
                      style={{
                        background: "oklch(0.19 0.04 147)",
                        borderColor: "oklch(0.30 0.05 147)",
                      }}
                    >
                      <SelectValue placeholder="Select table" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          Table {n}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-1">
                  <label
                    htmlFor="booking-notes"
                    className="text-xs tracking-widest uppercase text-muted-foreground mb-2 block"
                  >
                    Notes (optional)
                  </label>
                  <Textarea
                    value={form.notes}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, notes: e.target.value }))
                    }
                    placeholder="Any special requirements..."
                    rows={3}
                    data-ocid="booking.notes.textarea"
                    style={{
                      background: "oklch(0.19 0.04 147)",
                      borderColor: "oklch(0.30 0.05 147)",
                    }}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-ocid="booking.reserve.submit_button"
                className="w-full h-12 text-sm tracking-widest uppercase"
                style={{
                  background: "oklch(0.73 0.11 75)",
                  color: "oklch(0.12 0.03 147)",
                  fontWeight: 700,
                }}
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Reserving...
                  </>
                ) : (
                  <>
                    RESERVE NOW <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>

              {createMutation.isSuccess && (
                <div
                  data-ocid="booking.success_state"
                  className="flex items-center gap-2 text-sm p-4 rounded"
                  style={{
                    background: "oklch(0.45 0.12 147 / 0.2)",
                    border: "1px solid oklch(0.55 0.12 147)",
                    color: "oklch(0.75 0.15 147)",
                  }}
                >
                  <Check className="w-4 h-4" /> Booking confirmed! Check your
                  email for details.
                </div>
              )}
              {createMutation.isError && (
                <div
                  data-ocid="booking.error_state"
                  className="text-sm p-4 rounded"
                  style={{
                    background: "oklch(0.45 0.18 27 / 0.2)",
                    border: "1px solid oklch(0.55 0.18 27)",
                    color: "oklch(0.75 0.2 27)",
                  }}
                >
                  Failed to create booking. Please try again.
                </div>
              )}
            </motion.form>
          ) : (
            <motion.div
              key="lookup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="flex gap-3">
                <Input
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="Enter your email address"
                  data-ocid="booking.lookup_email.input"
                  style={{
                    background: "oklch(0.19 0.04 147)",
                    borderColor: "oklch(0.30 0.05 147)",
                  }}
                />
                <Button
                  onClick={handleLookup}
                  disabled={lookupLoading}
                  data-ocid="booking.lookup.button"
                  style={{
                    background: "oklch(0.73 0.11 75)",
                    color: "oklch(0.12 0.03 147)",
                    fontWeight: 700,
                  }}
                >
                  {lookupLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Find Bookings"
                  )}
                </Button>
              </div>

              {lookupResults !== null &&
                (lookupResults.length === 0 ? (
                  <div
                    data-ocid="booking.lookup.empty_state"
                    className="text-center py-12 text-muted-foreground"
                  >
                    <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-40" />
                    <p>No bookings found for this email.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lookupResults.map((b, i) => (
                      <div
                        key={String(b.id)}
                        data-ocid={`booking.item.${i + 1}`}
                        className="flex items-center justify-between p-4 rounded"
                        style={{
                          background: "oklch(0.19 0.04 147)",
                          border: "1px solid oklch(0.30 0.05 147)",
                        }}
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            Table {String(b.tableNumber)} · {b.timeSlot}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {String(b.durationHours)}h ·{" "}
                            {new Date(Number(b.date)).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className="text-xs px-2 py-1 rounded"
                            style={statusColor(b.status)}
                          >
                            {b.status}
                          </span>
                          {b.status === Status.pending && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => cancelMutation.mutate(b.id)}
                              disabled={cancelMutation.isPending}
                              data-ocid={`booking.cancel_button.${i + 1}`}
                              className="text-xs"
                              style={{
                                borderColor: "oklch(0.55 0.18 27)",
                                color: "oklch(0.75 0.2 27)",
                              }}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Gallery Section ──────────────────────────────────────────────────────────

function GallerySection() {
  const ref = useFadeIn();
  return (
    <section
      id="gallery"
      className="section-fade py-24 px-4"
      ref={ref as React.RefObject<HTMLElement>}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-3"
            style={{ color: "oklch(0.73 0.11 75)" }}
          >
            INSIDE THE CLUB
          </p>
          <h2 className="font-display text-4xl md:text-5xl uppercase tracking-wide text-foreground">
            Our Gallery
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-6"
            style={{ background: "oklch(0.73 0.11 75)" }}
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {GALLERY_ITEMS.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              viewport={{ once: true }}
              data-ocid={`gallery.item.${i + 1}`}
              className="relative group overflow-hidden rounded cursor-pointer"
              style={{
                aspectRatio: "4/3",
                border: "1px solid oklch(0.30 0.05 147)",
              }}
            >
              <img
                src={item.img}
                alt={item.label}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{ background: "oklch(0.1 0.03 147 / 0.5)" }}
              />
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4"
                style={{ background: "oklch(0.1 0.03 147 / 0.75)" }}
              >
                <div>
                  <p className="text-sm font-display uppercase tracking-wider text-foreground">
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
              {/* Always-visible label on mobile */}
              <div
                className="absolute bottom-0 left-0 right-0 p-3 md:hidden"
                style={{ background: "oklch(0.1 0.03 147 / 0.8)" }}
              >
                <p className="text-xs font-display uppercase tracking-wider text-foreground">
                  {item.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pricing Section ──────────────────────────────────────────────────────────

function PricingSection() {
  const ref = useFadeIn();
  const { actor } = useActor();
  const { data: plans } = useQuery<PricingPlan[]>({
    queryKey: ["pricing"],
    queryFn: async () => {
      if (!actor) return FALLBACK_PRICING;
      const result = await actor.listPricingPlans();
      return result.length > 0 ? result : FALLBACK_PRICING;
    },
  });

  const displayPlans = plans ?? FALLBACK_PRICING;
  const scrollTo = (href: string) =>
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="pricing"
      className="section-fade py-24 px-4"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "oklch(0.16 0.038 147)" }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-3"
            style={{ color: "oklch(0.73 0.11 75)" }}
          >
            TRANSPARENT PRICING
          </p>
          <h2 className="font-display text-4xl md:text-5xl uppercase tracking-wide text-foreground">
            Pricing & Membership
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-6"
            style={{ background: "oklch(0.73 0.11 75)" }}
          />
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {displayPlans.map((plan, i) => {
            const isPopular = i === 1;
            return (
              <motion.div
                key={String(plan.id)}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                viewport={{ once: true }}
                data-ocid={`pricing.item.${i + 1}`}
                className="card-hover relative rounded p-8 flex flex-col"
                style={{
                  background: isPopular
                    ? "oklch(0.19 0.04 147)"
                    : "oklch(0.17 0.038 147)",
                  border: isPopular
                    ? "1px solid oklch(0.73 0.11 75)"
                    : "1px solid oklch(0.28 0.05 147)",
                  boxShadow: isPopular
                    ? "0 0 40px oklch(0.73 0.11 75 / 0.15)"
                    : "none",
                }}
              >
                {isPopular && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-xs tracking-widest uppercase rounded-full"
                    style={{
                      background: "oklch(0.73 0.11 75)",
                      color: "oklch(0.12 0.03 147)",
                      fontWeight: 700,
                    }}
                  >
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-display text-xl uppercase tracking-wide text-foreground mb-1">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1 mt-4">
                    <span
                      className="text-4xl font-bold"
                      style={{ color: "oklch(0.82 0.12 80)" }}
                    >
                      £{String(plan.price)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      /{plan.period}
                    </span>
                  </div>
                </div>
                <ul className="space-y-3 flex-1 mb-8">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Check
                        className="w-3.5 h-3.5 flex-shrink-0"
                        style={{ color: "oklch(0.73 0.11 75)" }}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => scrollTo("#booking")}
                  data-ocid={`pricing.join_now.button.${i + 1}`}
                  className="w-full text-sm tracking-widest uppercase"
                  style={
                    isPopular
                      ? {
                          background: "oklch(0.73 0.11 75)",
                          color: "oklch(0.12 0.03 147)",
                          fontWeight: 700,
                        }
                      : {
                          background: "transparent",
                          border: "1px solid oklch(0.73 0.11 75 / 0.5)",
                          color: "oklch(0.73 0.11 75)",
                        }
                  }
                >
                  Join Now
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Contact Section ──────────────────────────────────────────────────────────

function ContactSection() {
  const ref = useFadeIn();
  const { actor } = useActor();
  const { data: contact } = useQuery<ContactInfo>({
    queryKey: ["contact"],
    queryFn: async () => {
      if (!actor) return FALLBACK_CONTACT;
      const result = await actor.getContactInfo();
      return result ?? FALLBACK_CONTACT;
    },
  });
  const info = contact ?? FALLBACK_CONTACT;

  return (
    <section
      id="contact"
      className="section-fade py-24 px-4"
      ref={ref as React.RefObject<HTMLElement>}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-3"
            style={{ color: "oklch(0.73 0.11 75)" }}
          >
            FIND US
          </p>
          <h2 className="font-display text-4xl md:text-5xl uppercase tracking-wide text-foreground">
            Location & Contact
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-6"
            style={{ background: "oklch(0.73 0.11 75)" }}
          />
        </div>
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Map placeholder */}
          <div
            className="rounded overflow-hidden"
            style={{
              border: "1px solid oklch(0.30 0.05 147)",
              aspectRatio: "4/3",
            }}
          >
            <div
              className="w-full h-full relative flex items-center justify-center"
              style={{ background: "oklch(0.16 0.038 147)" }}
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: `repeating-linear-gradient(0deg, oklch(0.22 0.04 147 / 0.5) 0px, oklch(0.22 0.04 147 / 0.5) 1px, transparent 1px, transparent 40px),
                repeating-linear-gradient(90deg, oklch(0.22 0.04 147 / 0.5) 0px, oklch(0.22 0.04 147 / 0.5) 1px, transparent 1px, transparent 40px)`,
                }}
              />
              <div className="relative z-10 text-center">
                <div
                  className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center"
                  style={{
                    background: "oklch(0.73 0.11 75)",
                    boxShadow: "0 0 20px oklch(0.73 0.11 75 / 0.5)",
                  }}
                >
                  <MapPin
                    className="w-5 h-5"
                    style={{ color: "oklch(0.12 0.03 147)" }}
                  />
                </div>
                <p className="text-sm font-display uppercase tracking-wider text-foreground">
                  Circle Center
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Mayfair, London
                </p>
              </div>
            </div>
          </div>

          {/* Contact details */}
          <div className="space-y-8">
            <div>
              <h3 className="font-display text-xl uppercase tracking-wide text-foreground mb-6">
                Get In Touch
              </h3>
              <div className="space-y-5">
                {[
                  { icon: MapPin, label: "Address", value: info.address },
                  { icon: Phone, label: "Phone", value: info.phone },
                  { icon: Mail, label: "Email", value: info.email },
                  { icon: Clock, label: "Opening Hours", value: info.hours },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-4">
                    <div
                      className="w-9 h-9 rounded flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "oklch(0.73 0.11 75 / 0.12)",
                        border: "1px solid oklch(0.73 0.11 75 / 0.3)",
                      }}
                    >
                      <item.icon
                        className="w-4 h-4"
                        style={{ color: "oklch(0.73 0.11 75)" }}
                      />
                    </div>
                    <div>
                      <p className="text-xs tracking-widest uppercase text-muted-foreground mb-0.5">
                        {item.label}
                      </p>
                      <p className="text-sm text-foreground">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="pt-4"
              style={{ borderTop: "1px solid oklch(0.28 0.05 147)" }}
            >
              <p className="text-xs tracking-widest uppercase text-muted-foreground mb-4">
                Follow Us
              </p>
              <div className="flex gap-3">
                {[Instagram, Facebook, Twitter].map((Icon) => (
                  <button
                    type="button"
                    key={Icon.displayName ?? Icon.name}
                    className="w-9 h-9 rounded flex items-center justify-center transition-all duration-200 hover:scale-110"
                    style={{
                      background: "oklch(0.22 0.04 147)",
                      border: "1px solid oklch(0.30 0.05 147)",
                    }}
                  >
                    <Icon
                      className="w-4 h-4"
                      style={{ color: "oklch(0.73 0.11 75)" }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Admin Section ────────────────────────────────────────────────────────────

function AdminSection() {
  const ref = useFadeIn();
  const { actor } = useActor();
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const { data: isAdmin, isLoading: adminLoading } = useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: () => actor!.isCallerAdmin(),
    enabled: isLoggedIn,
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["adminBookings"],
    queryFn: () => actor!.adminGetAllBookings(),
    enabled: isAdmin === true,
  });

  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: bigint; status: Status }) =>
      actor!.adminUpdateBookingStatus(id, status),
    onSuccess: () => {
      toast.success("Booking status updated.");
      queryClient.invalidateQueries({ queryKey: ["adminBookings"] });
    },
    onError: () => toast.error("Failed to update status."),
  });

  const statusBadgeStyle = (s: Status) => {
    if (s === Status.confirmed)
      return {
        background: "oklch(0.45 0.12 147 / 0.3)",
        color: "oklch(0.75 0.15 147)",
        border: "1px solid oklch(0.55 0.12 147)",
      };
    if (s === Status.cancelled)
      return {
        background: "oklch(0.45 0.18 27 / 0.3)",
        color: "oklch(0.75 0.2 27)",
        border: "1px solid oklch(0.55 0.18 27)",
      };
    return {
      background: "oklch(0.73 0.11 75 / 0.2)",
      color: "oklch(0.82 0.12 80)",
      border: "1px solid oklch(0.73 0.11 75 / 0.5)",
    };
  };

  return (
    <section
      id="admin"
      className="section-fade py-24 px-4"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "oklch(0.13 0.032 147)" }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-3"
            style={{ color: "oklch(0.73 0.11 75)" }}
          >
            STAFF ONLY
          </p>
          <h2 className="font-display text-4xl md:text-5xl uppercase tracking-wide text-foreground">
            Admin Dashboard
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-6"
            style={{ background: "oklch(0.73 0.11 75)" }}
          />
        </div>

        {!isLoggedIn ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            data-ocid="admin.login.panel"
            className="max-w-md mx-auto text-center py-16 rounded"
            style={{
              background: "oklch(0.17 0.038 147)",
              border: "1px solid oklch(0.30 0.05 147)",
            }}
          >
            <Shield
              className="w-12 h-12 mx-auto mb-6"
              style={{ color: "oklch(0.73 0.11 75)" }}
            />
            <h3 className="font-display text-xl uppercase tracking-wide text-foreground mb-2">
              Access Restricted
            </h3>
            <p className="text-sm text-muted-foreground mb-8">
              Sign in with your Internet Identity to access the admin dashboard.
            </p>
            <Button
              onClick={() => login()}
              disabled={isLoggingIn}
              data-ocid="admin.login.primary_button"
              className="text-sm tracking-widest uppercase"
              style={{
                background: "oklch(0.73 0.11 75)",
                color: "oklch(0.12 0.03 147)",
                fontWeight: 700,
              }}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </motion.div>
        ) : adminLoading ? (
          <div data-ocid="admin.loading_state" className="text-center py-16">
            <Loader2
              className="w-8 h-8 animate-spin mx-auto"
              style={{ color: "oklch(0.73 0.11 75)" }}
            />
          </div>
        ) : !isAdmin ? (
          <div
            data-ocid="admin.error_state"
            className="max-w-md mx-auto text-center py-16 rounded"
            style={{
              background: "oklch(0.17 0.038 147)",
              border: "1px solid oklch(0.45 0.18 27 / 0.5)",
            }}
          >
            <Shield
              className="w-10 h-10 mx-auto mb-4"
              style={{ color: "oklch(0.75 0.2 27)" }}
            />
            <p className="text-sm text-muted-foreground mb-4">
              You don't have admin privileges.
            </p>
            <Button
              variant="outline"
              onClick={() => clear()}
              data-ocid="admin.logout.button"
              className="text-xs"
            >
              Sign Out
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ background: "oklch(0.73 0.11 75)" }}
                />
                <span className="text-xs tracking-widest uppercase text-muted-foreground">
                  Admin Mode Active
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clear()}
                data-ocid="admin.logout.button"
                className="text-xs text-muted-foreground"
              >
                <LogOut className="w-3 h-3 mr-1" />
                Sign Out
              </Button>
            </div>

            {bookingsLoading ? (
              <div
                data-ocid="admin.bookings.loading_state"
                className="text-center py-12"
              >
                <Loader2
                  className="w-6 h-6 animate-spin mx-auto"
                  style={{ color: "oklch(0.73 0.11 75)" }}
                />
              </div>
            ) : !bookings || bookings.length === 0 ? (
              <div
                data-ocid="admin.bookings.empty_state"
                className="text-center py-16 rounded"
                style={{
                  background: "oklch(0.17 0.038 147)",
                  border: "1px solid oklch(0.28 0.05 147)",
                }}
              >
                <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm text-muted-foreground">
                  No bookings yet.
                </p>
              </div>
            ) : (
              <div
                className="rounded overflow-hidden"
                style={{ border: "1px solid oklch(0.28 0.05 147)" }}
              >
                <Table>
                  <TableHeader>
                    <TableRow
                      style={{
                        background: "oklch(0.17 0.038 147)",
                        borderBottom: "1px solid oklch(0.28 0.05 147)",
                      }}
                    >
                      {[
                        "Name",
                        "Email",
                        "Table",
                        "Time",
                        "Date",
                        "Duration",
                        "Status",
                        "Actions",
                      ].map((h) => (
                        <TableHead
                          key={h}
                          className="text-xs tracking-widest uppercase"
                          style={{ color: "oklch(0.73 0.11 75)" }}
                        >
                          {h}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((b, i) => (
                      <TableRow
                        key={String(b.id)}
                        data-ocid={`admin.booking.row.${i + 1}`}
                        style={{
                          borderBottom: "1px solid oklch(0.22 0.04 147)",
                        }}
                      >
                        <TableCell className="text-sm text-foreground">
                          {b.name}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {b.email}
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          #{String(b.tableNumber)}
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {b.timeSlot}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(Number(b.date)).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {String(b.durationHours)}h
                        </TableCell>
                        <TableCell>
                          <span
                            className="text-xs px-2 py-1 rounded"
                            style={statusBadgeStyle(b.status)}
                          >
                            {b.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {b.status !== Status.confirmed && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  updateMutation.mutate({
                                    id: b.id,
                                    status: Status.confirmed,
                                  })
                                }
                                disabled={updateMutation.isPending}
                                data-ocid={`admin.confirm_button.${i + 1}`}
                                className="text-xs h-7 px-2"
                                style={{
                                  background: "oklch(0.45 0.12 147 / 0.3)",
                                  color: "oklch(0.75 0.15 147)",
                                  border: "1px solid oklch(0.55 0.12 147)",
                                }}
                              >
                                Confirm
                              </Button>
                            )}
                            {b.status !== Status.cancelled && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  updateMutation.mutate({
                                    id: b.id,
                                    status: Status.cancelled,
                                  })
                                }
                                disabled={updateMutation.isPending}
                                data-ocid={`admin.cancel_button.${i + 1}`}
                                className="text-xs h-7 px-2"
                                style={{
                                  background: "oklch(0.45 0.18 27 / 0.3)",
                                  color: "oklch(0.75 0.2 27)",
                                  border: "1px solid oklch(0.55 0.18 27)",
                                }}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  const scrollTo = (href: string) =>
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        background: "oklch(0.10 0.028 147)",
        borderTop: "1px solid oklch(0.73 0.11 75 / 0.2)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="relative w-8 h-8">
                <Circle
                  className="absolute inset-0 w-8 h-8 text-gold"
                  strokeWidth={1.5}
                />
                <Circle
                  className="absolute w-4 h-4 text-gold-dark"
                  strokeWidth={2}
                  style={{ top: 8, left: 8 }}
                />
              </div>
              <span className="font-display text-sm tracking-widest text-foreground uppercase">
                Circle Center
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-6">
              London's premier snooker destination. Eight championship tables,
              expert coaching, and an exclusive members' experience since 1987.
            </p>
            <div className="flex gap-3">
              {[Instagram, Facebook, Twitter].map((Icon) => (
                <button
                  type="button"
                  key={Icon.displayName ?? Icon.name}
                  className="w-8 h-8 rounded flex items-center justify-center transition-colors"
                  style={{
                    border: "1px solid oklch(0.30 0.05 147)",
                    color: "oklch(0.73 0.11 75)",
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4
              className="text-xs tracking-[0.3em] uppercase mb-5"
              style={{ color: "oklch(0.73 0.11 75)" }}
            >
              Quick Links
            </h4>
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(link.href);
                  }}
                  data-ocid={`footer.${link.label.toLowerCase().replace(" ", "_")}.link`}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3" />
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4
              className="text-xs tracking-[0.3em] uppercase mb-5"
              style={{ color: "oklch(0.73 0.11 75)" }}
            >
              Stay Updated
            </h4>
            <p className="text-xs text-muted-foreground mb-4">
              Subscribe for tournament updates, special offers, and member
              events.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Your email"
                data-ocid="footer.newsletter.input"
                className="text-xs h-9"
                style={{
                  background: "oklch(0.16 0.038 147)",
                  borderColor: "oklch(0.28 0.05 147)",
                }}
              />
              <Button
                size="sm"
                data-ocid="footer.newsletter.button"
                className="h-9 px-3"
                style={{
                  background: "oklch(0.73 0.11 75)",
                  color: "oklch(0.12 0.03 147)",
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div
          className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderTop: "1px solid oklch(0.22 0.04 147)" }}
        >
          <p className="text-xs text-muted-foreground">
            © {year} Circle Center Snooker Club. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
              style={{ color: "oklch(0.73 0.11 75)" }}
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── App Root ────────────────────────────────────────────────────────────────

export default function App() {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0.3 },
    );
    for (const s of sections) {
      observer.observe(s);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(0.14 0.035 147)" }}
    >
      <Navigation activeSection={activeSection} />
      <main>
        <HeroSection />
        <AboutSection />
        <BookingSection />
        <GallerySection />
        <PricingSection />
        <ContactSection />
        <AdminSection />
      </main>
      <Footer />
      <Toaster richColors />
    </div>
  );
}
