import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Search,
  Palette,
  FileText,
  Target,
  Rocket,
  ShieldCheck,
  ChevronDown,
  Twitter,
  Mail,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";

/* ============================================================
   ALTIQ AI — Landing + Auth (Phase 1)
   Glassmorphism throughout. Fixed orbital starfield background.
   Geist headings / Montserrat body. Monochrome only.
   ============================================================ */

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700&display=swap');
`;
const GEIST = { fontFamily: "Geist, sans-serif" };
const MONT = { fontFamily: "Montserrat, sans-serif" };

/* ---------------- Scroll reveal ---------------- */
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, visible] = useReveal();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------------- Fixed orbital starfield (viewport-locked = visibly alive + enables glass) ---------------- */
function OrbitalBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf;
    let w, h, dpr;

    const stars = [];
    const dust = [];
    const orbits = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function init() {
      stars.length = 0;
      dust.length = 0;
      orbits.length = 0;

      const starCount = Math.floor((w * h) / 3600);
      for (let i = 0; i < starCount; i++) {
        const bright = Math.random() < 0.18;
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.2 + 0.3,
          baseAlpha: bright ? Math.random() * 0.3 + 0.6 : Math.random() * 0.4 + 0.35,
          bright,
          twinkleSpeed: Math.random() * 0.8 + 0.25,
          twinklePhase: Math.random() * Math.PI * 2,
          driftX: (Math.random() - 0.5) * 0.06,
          driftY: (Math.random() - 0.5) * 0.06,
        });
      }

      const dustCount = Math.floor((w * h) / 16000);
      for (let i = 0; i < dustCount; i++) {
        dust.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 2.2 + 0.6,
          alpha: Math.random() * 0.18 + 0.06,
          driftX: (Math.random() - 0.5) * 0.1,
          driftY: (Math.random() - 0.5) * 0.1,
        });
      }

      const orbitCount = 5;
      for (let i = 0; i < orbitCount; i++) {
        const cx = w * (0.1 + Math.random() * 0.8);
        const cy = h * (0.1 + Math.random() * 0.8);
        const rx = 50 + Math.random() * 170;
        const ry = rx * (0.35 + Math.random() * 0.35);
        orbits.push({
          cx,
          cy,
          rx,
          ry,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.0009,
          angle: Math.random() * Math.PI * 2,
          angleSpeed: 0.0018 + Math.random() * 0.0022,
          planetR: 1.8 + Math.random() * 2.8,
          ringAlpha: 0.09 + Math.random() * 0.07,
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);

      for (const d of dust) {
        d.x += d.driftX;
        d.y += d.driftY;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        if (d.y > h + 10) d.y = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(150,150,150,${d.alpha})`;
        ctx.fill();
      }

      for (const s of stars) {
        s.x += s.driftX;
        s.y += s.driftY;
        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;
        const twinkle = Math.sin(t * 0.0012 * s.twinkleSpeed + s.twinklePhase) * 0.5 + 0.5;
        const alpha = s.baseAlpha * (0.4 + twinkle * 0.6);

        if (s.bright) {
          const glowR = s.r * 6;
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
          grad.addColorStop(0, `rgba(50,50,50,${alpha * 0.55})`);
          grad.addColorStop(1, `rgba(50,50,50,0)`);
          ctx.beginPath();
          ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15,15,15,${alpha})`;
        ctx.fill();
      }

      for (const o of orbits) {
        o.rotation += o.rotationSpeed;
        o.angle += o.angleSpeed;

        ctx.save();
        ctx.translate(o.cx, o.cy);
        ctx.rotate(o.rotation);
        ctx.beginPath();
        ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(80,80,80,${o.ringAlpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const px = Math.cos(o.angle) * o.rx;
        const py = Math.sin(o.angle) * o.ry;
        ctx.beginPath();
        ctx.arc(px, py, o.planetR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(35,35,35,0.45)`;
        ctx.shadowColor = `rgba(35,35,35,0.3)`;
        ctx.shadowBlur = 7;
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    }

    resize();
    init();
    raf = requestAnimationFrame(draw);
    const onResize = () => {
      resize();
      init();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen pointer-events-none z-0"
    />
  );
}

/* ---------------- Logo ---------------- */
function Logo({ size = 30, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 group"
      aria-label="ALTIQ AI — home"
    >
      <img
        src="/altiq-logo.svg"
        alt=""
        width={size}
        height={size}
        onError={(e) => {
          e.currentTarget.style.display = "none";
          e.currentTarget.nextSibling.style.display = "flex";
        }}
      />
      <div
        style={{ width: size, height: size, display: "none" }}
        className="items-center justify-center relative shrink-0"
      >
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="10" stroke="#111111" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="2.4" fill="#111111" />
          <ellipse
            cx="16"
            cy="16"
            rx="15"
            ry="5.5"
            stroke="#111111"
            strokeWidth="1.6"
            transform="rotate(-18 16 16)"
          />
        </svg>
      </div>
      <span
        style={GEIST}
        className="font-bold text-[18px] tracking-wide text-[#111111] uppercase group-hover:opacity-70 transition-opacity"
      >
        ALTIQ AI
      </span>
    </button>
  );
}

/* ---------------- Glass button ---------------- */
function GlassButton({ children, variant = "glass", className = "", ...props }) {
  const base =
    "text-[14.5px] font-medium rounded-full transition-all duration-200 flex items-center justify-center gap-2";
  const variants = {
    solid:
      "text-white bg-[#111111]/90 backdrop-blur-xl hover:bg-[#111111] shadow-[0_4px_20px_rgba(0,0,0,0.15)]",
    glass:
      "text-[#111111] bg-white/35 backdrop-blur-xl border border-white/60 hover:bg-white/55 shadow-[0_4px_20px_rgba(0,0,0,0.04)]",
    ghost: "text-[#111111] hover:bg-white/30 backdrop-blur-xl",
  };
  return (
    <button style={GEIST} className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

/* ---------------- Glass card ---------------- */
const GLASS_TINT = "rgba(140, 140, 140, 0.62)";

function GlassCard({ children, className = "" }) {
  return (
    <div
      style={{ backgroundColor: GLASS_TINT, borderRadius: "18px" }}
      className={`backdrop-blur-xl border border-white/25 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.12)] ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------------- Nav ---------------- */
function Nav({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const links = ["Product", "How it works", "Ecosystem", "FAQ"];

  return (
    <header className="fixed top-0 inset-x-0 z-30">
      <div className="max-w-7xl mx-auto px-5 md:px-8 pt-4">
        <div
          style={{ backgroundColor: GLASS_TINT }}
          className="flex items-center justify-between backdrop-blur-xl border border-white/25 rounded-full pl-5 pr-3 md:pl-6 md:pr-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
        >
          <Logo size={26} onClick={() => onNavigate("landing")} />

          {/* Desktop: exactly 5 clickable items — 4 section links + Get Started, with a deliberately wide gap after the logo */}
          <div className="hidden md:flex items-center gap-8 ml-16">
            {links.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase().replace(/\s/g, "-")}`}
                style={GEIST}
                className="text-[14px] font-medium text-[#5E5E5E] hover:text-[#111111] transition-colors duration-200 whitespace-nowrap"
              >
                {l}
              </a>
            ))}
            <GlassButton variant="solid" className="px-5 py-2.5 ml-2" onClick={() => onNavigate("signup")}>
              Get Started <ArrowRight size={15} />
            </GlassButton>
          </div>

          {/* Mobile: small hamburger, opens the sidebar */}
          <button
            className="md:hidden w-9 h-9 flex items-center justify-center text-[#111111] rounded-full hover:bg-white/30 transition-colors duration-200"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Mobile off-canvas sidebar */}
      <div
        className={`md:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* backdrop — tapping outside the panel closes it */}
        <div
          className="absolute inset-0 bg-black/25 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        {/* sliding panel */}
        <div
          style={{ backgroundColor: GLASS_TINT }}
          className={`absolute top-0 right-0 h-full w-[78%] max-w-xs backdrop-blur-2xl border-l border-white/25 shadow-[-8px_0_32px_rgba(0,0,0,0.15)] px-6 pt-6 pb-8 flex flex-col transition-transform duration-400 ease-out ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between mb-10">
            <Logo size={24} onClick={() => { onNavigate("landing"); setOpen(false); }} />
            <button
              className="w-9 h-9 flex items-center justify-center text-[#111111] rounded-full hover:bg-white/30 transition-colors duration-200"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X size={19} strokeWidth={2} />
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase().replace(/\s/g, "-")}`}
                style={GEIST}
                className="text-[15.5px] font-medium text-[#111111] py-3 border-b border-white/20"
                onClick={() => setOpen(false)}
              >
                {l}
              </a>
            ))}
          </nav>

          <GlassButton
            variant="solid"
            className="w-full py-3 mt-8"
            onClick={() => {
              onNavigate("signup");
              setOpen(false);
            }}
          >
            Get Started <ArrowRight size={15} />
          </GlassButton>
        </div>
      </div>
    </header>
  );
}

/* ---------------- Hero ---------------- */
function Hero({ onNavigate }) {
  return (
    <section className="relative z-10 max-w-5xl mx-auto px-6 md:px-10 pt-36 md:pt-44 pb-20 md:pb-32 text-center">
      <Reveal>
        <div style={GEIST} className="inline-flex items-center gap-2 text-[13px] font-medium text-[#5E5E5E] bg-white/40 backdrop-blur-xl border border-white/60 rounded-full px-4 py-1.5 mb-8">
          <Sparkles size={13} />
          Built exclusively for Stacks &amp; Zero Authority DAO
        </div>
      </Reveal>
      <Reveal delay={80}>
        <h1 style={{ ...GEIST, lineHeight: 1.05 }} className="font-bold text-[42px] sm:text-[54px] md:text-[64px] tracking-tight text-[#111111] mb-6">
          Build smarter.
          <br />
          Position better. Win more.
        </h1>
      </Reveal>
      <Reveal delay={160}>
        <p style={MONT} className="text-[16.5px] md:text-[18px] leading-relaxed text-[#5E5E5E] max-w-2xl mx-auto mb-10">
          The Builder Operating System that turns an idea into a funded,
          launch-ready product — research, branding, and opportunity discovery
          in one workspace, built for Stacks and Zero Authority DAO.
        </p>
      </Reveal>
      <Reveal delay={240}>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <GlassButton variant="solid" className="px-7 py-3.5 w-full sm:w-auto" onClick={() => onNavigate("signup")}>
            Get Started <ArrowRight size={16} />
          </GlassButton>
          <GlassButton
            variant="glass"
            className="px-7 py-3.5 w-full sm:w-auto"
            onClick={() => document.getElementById("product")?.scrollIntoView({ behavior: "smooth" })}
          >
            Learn more
          </GlassButton>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Section heading ---------------- */
function SectionHeading({ eyebrow, title, sub, center = true }) {
  return (
    <Reveal className={`${center ? "text-center mx-auto" : ""} mb-14 max-w-2xl`}>
      {eyebrow && (
        <div style={GEIST} className="text-[13px] font-medium text-[#5E5E5E] mb-3 tracking-wide uppercase">
          {eyebrow}
        </div>
      )}
      <h2 style={GEIST} className="font-bold text-[28px] md:text-[34px] tracking-tight text-[#111111] mb-4">
        {title}
      </h2>
      {sub && (
        <p style={MONT} className="text-[15.5px] leading-relaxed text-[#5E5E5E]">
          {sub}
        </p>
      )}
    </Reveal>
  );
}

/* ---------------- Problem ---------------- */
function Problem() {
  const paragraphs = [
    "Every year, talented builders lose ground on ideas that deserved to win — not for lack of skill, but because the path from concept to funding is scattered across a dozen disconnected tools.",
    "Even after finding a promising grant or bounty, the real work has barely started: understanding the organizer, preparing a credible brand, writing a compelling application — all while still building the product.",
    "The cost isn't talent. It's time. Founders spend more hours preparing than building, and the projects that lose aren't always the weakest — just the ones nobody had time to properly present.",
  ];
  return (
    <section id="product" className="relative z-10 max-w-3xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <SectionHeading eyebrow="The problem" title="Building is hard enough without the paperwork chasing you." />
      <div className="space-y-5">
        {paragraphs.map((p, i) => (
          <Reveal key={i} delay={i * 80}>
            <p style={MONT} className="text-[15.5px] leading-[1.8] text-[#5E5E5E]">{p}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
function HowItWorks() {
  const steps = [
    { title: "Idea", desc: "Describe what you're building. ALTIQ AI starts working immediately." },
    { title: "Research", desc: "Competitors, market gaps, and positioning — mapped automatically." },
    { title: "Brand", desc: "A complete identity: names, palette, voice, and visual direction." },
    { title: "Plan", desc: "Documentation, architecture, and a roadmap you can actually follow." },
    { title: "Build", desc: "You write the product. ALTIQ AI keeps everything organized around it." },
    { title: "Discover", desc: "Grants, bounties, and programs matched to your project as it grows." },
    { title: "Prepare", desc: "Submission-ready drafts, checklists, and readiness scoring." },
    { title: "Submit", desc: "You review, you decide, you submit — with confidence in the details." },
    { title: "Launch", desc: "A funded, positioned, launch-ready product — built your way." },
  ];
  return (
    <section id="how-it-works" className="relative z-10 max-w-5xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <SectionHeading eyebrow="How it works" title="One workspace, from first idea to first opportunity." sub="Every stage feeds the next. Nothing has to be repeated, and nothing gets lost along the way." />
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={(i % 3) * 90}>
            <GlassCard className="p-6 h-full hover:brightness-90 transition-all duration-300">
              <div style={GEIST} className="text-[13px] text-[#5E5E5E] mb-3">{String(i + 1).padStart(2, "0")}</div>
              <h3 style={GEIST} className="font-semibold text-[17px] text-[#111111] mb-2">{s.title}</h3>
              <p style={MONT} className="text-[14px] leading-relaxed text-[#5E5E5E]">{s.desc}</p>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Features ---------------- */
function Features() {
  const features = [
    { icon: Target, title: "AI Idea Validation", desc: "ALTIQ AI stress-tests your concept against real competitors and market demand, then scores its potential and flags what's missing before you build the wrong thing." },
    { icon: Search, title: "Market & Competitor Research", desc: "A complete research report — competitor comparisons, market gaps, and where your product can genuinely stand apart — generated in minutes, not weeks." },
    { icon: Palette, title: "Brand Studio", desc: "Names, taglines, mission and vision statements, color direction, and visual concepts — a full identity kit built around what you're building." },
    { icon: FileText, title: "Documentation Generator", desc: "READMEs, whitepapers, architecture overviews, and pitch outlines, written to a publishable standard and fully editable from day one." },
    { icon: Rocket, title: "Opportunity Matching", desc: "Grants, bounties, and builder programs from Zero Authority DAO and official Stacks sources, matched to your profile and project — with a clear reason for every match." },
    { icon: ShieldCheck, title: "Submission Assistant", desc: "Project summaries, technical overviews, and impact statements drafted for you. You review, refine, and submit — nothing goes out without your approval." },
  ];
  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <SectionHeading eyebrow="What ALTIQ AI does" title="Everything around the build — handled." sub="Six systems working from the same context: your builder profile and your project." />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 90}>
            <GlassCard className="p-7 h-full hover:brightness-90 hover:-translate-y-1 transition-all duration-300">
              <div className="w-11 h-11 rounded-2xl bg-white/50 border border-white/60 flex items-center justify-center mb-5">
                <f.icon size={18} strokeWidth={1.75} className="text-[#111111]" />
              </div>
              <h3 style={GEIST} className="font-semibold text-[18px] text-[#111111] mb-2.5">{f.title}</h3>
              <p style={MONT} className="text-[14.5px] leading-relaxed text-[#5E5E5E]">{f.desc}</p>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Why ALTIQ ---------------- */
function WhyAltiq() {
  const rows = [
    ["Scattered tools", "One connected workspace, shared context across every feature"],
    ["Generic grant lists", "Matches scored against your actual profile and project"],
    ["Manual research", "Full reports generated in minutes, always current"],
    ["Starting from a blank page", "Draft documentation, branding, and applications ready to edit"],
    ["Guessing what's missing", "A live readiness score that explains exactly what to improve"],
  ];
  return (
    <section id="ecosystem" className="relative z-10 max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <SectionHeading eyebrow="Why ALTIQ AI" title="Instead of ten disconnected tools." />
      <Reveal>
        <GlassCard className="overflow-hidden">
          {rows.map(([before, after], i) => (
            <div key={before} className={`grid grid-cols-2 ${i !== rows.length - 1 ? "border-b border-white/40" : ""}`}>
              <div style={MONT} className="p-5 md:p-6 text-[14px] md:text-[15px] text-[#5E5E5E] border-r border-white/40">{before}</div>
              <div style={MONT} className="p-5 md:p-6 text-[14px] md:text-[15px] text-[#111111] font-medium">{after}</div>
            </div>
          ))}
        </GlassCard>
      </Reveal>
    </section>
  );
}

/* ---------------- Mission / Vision ---------------- */
function MissionVision() {
  return (
    <section className="relative z-10 max-w-5xl mx-auto px-6 md:px-10 py-20 md:py-28 grid md:grid-cols-2 gap-6">
      <Reveal>
        <GlassCard className="p-8 md:p-10 h-full">
          <h3 style={GEIST} className="font-bold text-[22px] text-[#111111] mb-4">Mission</h3>
          <p style={MONT} className="text-[15px] leading-relaxed text-[#5E5E5E]">
            To simplify the journey from idea to opportunity, giving builders in the Stacks ecosystem the tools and direction to create with confidence.
          </p>
        </GlassCard>
      </Reveal>
      <Reveal delay={100}>
        <GlassCard className="p-8 md:p-10 h-full">
          <h3 style={GEIST} className="font-bold text-[22px] text-[#111111] mb-4">Vision</h3>
          <p style={MONT} className="text-[15px] leading-relaxed text-[#5E5E5E]">
            To make world-class product building accessible to every builder in the ecosystem — helping great ideas reach the funding they deserve.
          </p>
        </GlassCard>
      </Reveal>
    </section>
  );
}

/* ---------------- Roadmap ---------------- */
function Roadmap() {
  const phases = [
    { title: "Private Development", desc: "Core platform built and hardened internally." },
    { title: "Closed Testing", desc: "A small group of Stacks builders stress-tests the workspace." },
    { title: "Public Beta", desc: "Open access begins, with active feedback loops." },
    { title: "AI Improvements", desc: "Matching accuracy and generation quality refined from real usage." },
    { title: "Community Expansion", desc: "Deeper Zero Authority DAO integration and builder programs." },
  ];
  return (
    <section className="relative z-10 max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <SectionHeading eyebrow="Roadmap" title="Where ALTIQ AI is headed." />
      <Reveal>
        <GlassCard className="p-8 md:p-10">
          <div className="relative pl-8">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-white/60" />
            <div className="space-y-10">
              {phases.map((p) => (
                <div key={p.title} className="relative">
                  <div className="absolute -left-8 top-1.5 w-3.5 h-3.5 rounded-full bg-white/70 border-2 border-[#111111]" />
                  <h4 style={GEIST} className="font-semibold text-[17px] text-[#111111] mb-1.5">{p.title}</h4>
                  <p style={MONT} className="text-[14.5px] text-[#5E5E5E] leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </Reveal>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
function FAQ() {
  const faqs = [
    { q: "What is ALTIQ AI?", a: "ALTIQ AI is a Builder Operating System — a single intelligent workspace that helps founders take an idea from validation through research, branding, documentation, and opportunity discovery, all the way to a submitted application." },
    { q: "Who is ALTIQ AI for?", a: "Independent builders, developers, and small teams creating products within the Stacks ecosystem who want to spend their time building rather than managing research and paperwork across a dozen tools." },
    { q: "Why does ALTIQ AI only focus on Stacks and Zero Authority DAO?", a: "Depth beats breadth. By focusing exclusively on one ecosystem, ALTIQ AI can offer accurate, verified opportunity data and genuinely relevant guidance instead of shallow coverage across many unrelated chains." },
    { q: "How does opportunity matching work?", a: "ALTIQ AI compares your builder profile — skills, experience, and interests — against your project's category, progress, and technical details, then scores every grant, bounty, or program against both." },
    { q: "Is my data secure?", a: "Yes. Authentication uses industry-standard practices, sensitive data is encrypted at rest, and all API requests are routed through a secured backend rather than exposed directly to the browser." },
    { q: "How does the AI validate ideas?", a: "It researches existing competitors and market signals, then produces a validation score along with strengths, weaknesses, and concrete suggestions for improvement." },
    { q: "Can I manage multiple projects?", a: "Yes. Each project gets its own workspace with independent research, branding, documentation, and opportunity matches — nothing is mixed between projects." },
    { q: "Where do grants and bounties come from?", a: "Exclusively from the Zero Authority DAO API and official Stacks ecosystem sources. ALTIQ AI never fabricates or scrapes opportunity data from unofficial sources." },
    { q: "How are bounties matched to me specifically?", a: "The same engine that matches grants applies to bounties — comparing required skills and deliverables against your profile and current project state." },
    { q: "Can the AI help prepare my application?", a: "Yes. ALTIQ AI drafts a project summary, technical overview, and impact statement tailored to the specific opportunity. You review and edit everything before submitting." },
    { q: "Will ALTIQ AI generate branding for my project?", a: "Yes — brand names, taglines, mission and vision statements, color direction, and visual concepts, all generated from your project's actual details." },
    { q: "Can I edit anything the AI generates?", a: "Everything. Every document, brand asset, and application draft is fully editable — the AI prepares a strong starting point, but you always have final control." },
    { q: "Is Google Sign-In supported?", a: "Yes. You can create an account and sign in with Google, or with email — both lead into the same builder profile and dashboard." },
    { q: "Will more ecosystems be added in the future?", a: "The current version is intentionally focused on Stacks and Zero Authority DAO. The architecture is built to support additional ecosystems later without disrupting the core product." },
    { q: "When will ALTIQ AI launch?", a: "ALTIQ AI is currently in private development. Closed testing and public beta dates will be announced as each phase completes — stay tuned for updates." },
  ];
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <section id="faq" className="relative z-10 max-w-3xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <SectionHeading eyebrow="FAQ" title="Questions builders ask us." />
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <Reveal key={f.q} delay={(i % 5) * 60}>
            <GlassCard className="overflow-hidden">
              <button onClick={() => setOpenIdx(openIdx === i ? null : i)} className="w-full flex items-center justify-between text-left p-5 md:p-6">
                <span style={GEIST} className="font-medium text-[15px] md:text-[16px] text-[#111111] pr-4">{f.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-[#5E5E5E] transition-transform duration-300 ${openIdx === i ? "rotate-180" : ""}`} />
              </button>
              <div className="grid transition-all duration-300 ease-in-out" style={{ gridTemplateRows: openIdx === i ? "1fr" : "0fr" }}>
                <div className="overflow-hidden">
                  <p style={MONT} className="px-5 md:px-6 pb-5 md:pb-6 text-[14.5px] leading-relaxed text-[#5E5E5E]">{f.a}</p>
                </div>
              </div>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Final CTA ---------------- */
function FinalCTA({ onNavigate }) {
  return (
    <section className="relative z-10 max-w-3xl mx-auto px-6 md:px-10 py-20 md:py-28 text-center">
      <Reveal>
        <GlassCard className="p-10 md:p-14">
          <h2 style={GEIST} className="font-bold text-[30px] md:text-[38px] tracking-tight text-[#111111] mb-5">
            Stop preparing. Start building.
          </h2>
          <p style={MONT} className="text-[15.5px] leading-relaxed text-[#5E5E5E] mb-9 max-w-xl mx-auto">
            Describe your idea, and ALTIQ AI starts working the moment you do — research, branding, and opportunities, built for the Stacks ecosystem.
          </p>
          <GlassButton variant="solid" className="px-8 py-3.5 mx-auto" onClick={() => onNavigate("signup")}>
            Get Started Free <ArrowRight size={16} />
          </GlassButton>
        </GlassCard>
      </Reveal>
    </section>
  );
}

/* ---------------- Footer ---------------- */
function Footer({ onNavigate }) {
  return (
    <footer className="relative z-10 px-4 md:px-8 pb-6">
      <div
        style={{ backgroundColor: GLASS_TINT, borderRadius: "22px" }}
        className="max-w-6xl mx-auto backdrop-blur-xl border border-white/25 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
      >
        <div className="px-6 md:px-10 py-14 grid sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <Logo size={26} onClick={() => onNavigate("landing")} />
            <p style={MONT} className="text-[13.5px] text-[#5E5E5E] mt-4 leading-relaxed">
              The Builder Operating System for Stacks and Zero Authority DAO.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a href="https://x.com/Altiq_AI" target="_blank" rel="noopener noreferrer" aria-label="ALTIQ AI on X" className="text-[#5E5E5E] hover:text-[#111111] transition-colors duration-200">
                <Twitter size={17} />
              </a>
            </div>
          </div>
          {[
            { title: "Product", links: ["Features", "How it works", "Ecosystem", "FAQ"] },
            { title: "Company", links: ["About", "Mission", "Vision", "Contact"] },
            { title: "Legal", links: ["Privacy Policy", "Terms of Service"] },
          ].map((col) => (
            <div key={col.title}>
              <h4 style={GEIST} className="font-medium text-[13.5px] text-[#111111] mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" style={MONT} className="text-[13.5px] text-[#5E5E5E] hover:text-[#111111] transition-colors">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/40 px-6 md:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p style={MONT} className="text-[12.5px] text-[#5E5E5E]">© {new Date().getFullYear()} ALTIQ AI. All rights reserved.</p>
          <p style={MONT} className="text-[12.5px] text-[#5E5E5E]">Build. Position. Win.</p>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- Auth screens ---------------- */
function GoogleMark() {
  return (
    <div className="w-[18px] h-[18px] rounded-full border border-[#111111] flex items-center justify-center text-[10px] font-bold" style={GEIST}>
      G
    </div>
  );
}

function AuthLayout({ title, sub, children, footer, onNavigate }) {
  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-28">
      <div className="w-full max-w-md">
        <button onClick={() => onNavigate("landing")} style={GEIST} className="flex items-center gap-1.5 text-[13.5px] text-[#5E5E5E] hover:text-[#111111] mb-6 transition-colors">
          <ArrowLeft size={14} /> Back to home
        </button>
        <GlassCard className="p-8 md:p-10">
          <div className="mb-8">
            <Logo size={26} onClick={() => onNavigate("landing")} />
          </div>
          <h1 style={GEIST} className="font-bold text-[26px] text-[#111111] mb-2 tracking-tight">{title}</h1>
          <p style={MONT} className="text-[14px] text-[#5E5E5E] mb-8 leading-relaxed">{sub}</p>
          {children}
        </GlassCard>
        <div className="text-center mt-6">{footer}</div>
      </div>
    </div>
  );
}

function GlassInput(props) {
  return (
    <input
      style={MONT}
      className="w-full bg-white/40 backdrop-blur-xl border border-white/60 rounded-2xl px-4 py-3 text-[14.5px] text-[#111111] placeholder:text-[#8a8a8a] outline-none focus:bg-white/60 focus:border-[#111111]/30 transition-all duration-200"
      {...props}
    />
  );
}

function SignUp({ onNavigate }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (form.password.length < 8) errs.password = "At least 8 characters";
    setErrors(errs);
    if (Object.keys(errs).length === 0) setSubmitted(true);
  }

  if (submitted) {
    return (
      <AuthLayout title="Check your inbox" sub="" onNavigate={onNavigate}>
        <p style={MONT} className="text-[14.5px] text-[#5E5E5E] leading-relaxed">
          We've sent a verification link to <span className="text-[#111111] font-medium">{form.email}</span>.
          Confirm it to complete your Builder Profile and land in your dashboard.
        </p>
        <p style={MONT} className="text-[12.5px] text-[#8a8a8a] mt-6 leading-relaxed">
          Account creation connects to the ALTIQ AI backend in Phase 2 — this screen previews the exact flow you'll ship with.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      sub="Start building with ALTIQ AI — free, no credit card required."
      onNavigate={onNavigate}
      footer={
        <p style={MONT} className="text-[13.5px] text-[#5E5E5E]">
          Already have an account?{" "}
          <button onClick={() => onNavigate("signin")} className="text-[#111111] font-medium underline underline-offset-2">
            Sign in
          </button>
        </p>
      }
    >
      <GlassButton variant="glass" className="w-full py-3 mb-4" type="button">
        <GoogleMark /> Continue with Google
      </GlassButton>
      <div className="flex items-center gap-3 mb-5">
        <div className="h-px bg-white/60 flex-1" />
        <span style={MONT} className="text-[12px] text-[#8a8a8a]">or</span>
        <div className="h-px bg-white/60 flex-1" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <GlassInput placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {errors.name && <p style={MONT} className="text-[12px] text-[#111111] mt-1.5 pl-1">{errors.name}</p>}
        </div>
        <div>
          <GlassInput type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {errors.email && <p style={MONT} className="text-[12px] text-[#111111] mt-1.5 pl-1">{errors.email}</p>}
        </div>
        <div>
          <GlassInput type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {errors.password && <p style={MONT} className="text-[12px] text-[#111111] mt-1.5 pl-1">{errors.password}</p>}
        </div>
        <GlassButton variant="solid" className="w-full py-3 mt-2" type="submit">
          Create account <ArrowRight size={15} />
        </GlassButton>
      </form>
    </AuthLayout>
  );
}

function SignIn({ onNavigate }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email) || form.password.length < 1) {
      setError("Enter a valid email and password");
      return;
    }
    setError("Sign-in connects to the ALTIQ AI backend in Phase 2 — validation shown here is a live preview.");
  }

  return (
    <AuthLayout
      title="Welcome back"
      sub="Sign in to continue building in your workspace."
      onNavigate={onNavigate}
      footer={
        <p style={MONT} className="text-[13.5px] text-[#5E5E5E]">
          Don't have an account?{" "}
          <button onClick={() => onNavigate("signup")} className="text-[#111111] font-medium underline underline-offset-2">
            Sign up
          </button>
        </p>
      }
    >
      <GlassButton variant="glass" className="w-full py-3 mb-4" type="button">
        <GoogleMark /> Continue with Google
      </GlassButton>
      <div className="flex items-center gap-3 mb-5">
        <div className="h-px bg-white/60 flex-1" />
        <span style={MONT} className="text-[12px] text-[#8a8a8a]">or</span>
        <div className="h-px bg-white/60 flex-1" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <GlassInput type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <GlassInput type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p style={MONT} className="text-[12px] text-[#111111] leading-relaxed">{error}</p>}
        <div className="flex justify-end">
          <button type="button" style={MONT} className="text-[13px] text-[#5E5E5E] hover:text-[#111111] transition-colors">Forgot password?</button>
        </div>
        <GlassButton variant="solid" className="w-full py-3" type="submit">
          Sign in <ArrowRight size={15} />
        </GlassButton>
      </form>
    </AuthLayout>
  );
}

/* ---------------- Page ---------------- */
export default function AltiqLanding() {
  const [view, setView] = useState("landing");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [view]);

  return (
    <div className="relative min-h-screen bg-[#ECECEC] overflow-x-hidden">
      <style>{FONT_IMPORT}</style>
      <OrbitalBackground />
      {view === "landing" && (
        <>
          <Nav onNavigate={setView} />
          <Hero onNavigate={setView} />
          <Problem />
          <HowItWorks />
          <Features />
          <WhyAltiq />
          <MissionVision />
          <Roadmap />
          <FAQ />
          <FinalCTA onNavigate={setView} />
          <Footer onNavigate={setView} />
        </>
      )}
      {view === "signup" && <SignUp onNavigate={setView} />}
      {view === "signin" && <SignIn onNavigate={setView} />}
    </div>
  );
}
