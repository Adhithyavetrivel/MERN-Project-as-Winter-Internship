
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import BackendTest from "../components/BackendTest";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Users,
  ClipboardList,
  BrainCircuit,
  FileText,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  Clock3,
} from "lucide-react";

const features = [
  {
    icon: ClipboardList,
    title: "Smart Task Management",
    description:
      "Create, assign, organize and track tasks while keeping your entire team productive.",
  },
  {
    icon: BrainCircuit,
    title: "AI Task Summaries",
    description:
      "Generate intelligent task summaries and extract important information automatically.",
  },
  {
    icon: FileText,
    title: "AI Document Assistant",
    description:
      "Upload documents and ask AI questions to quickly find the information you need.",
  },
  {
    icon: BarChart3,
    title: "Dashboard & Analytics",
    description:
      "Monitor team productivity, project progress and task performance in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Security",
    description:
      "Keep your workspace organized with secure access and permission management.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Bring your team together and collaborate on projects from one central workspace.",
  },
];

const workImages = [
  {
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    title: "Work better together",
    text: "Keep your team connected, aligned and moving toward shared goals.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=85",
    title: "Plan with clarity",
    text: "Organize ideas, manage priorities and stay ahead of deadlines.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=85",
    title: "Stay productive",
    text: "Create a focused workspace for everyday tasks and meaningful work.",
  },
];

function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#1C1917] text-[#ECCEA8]">
      <Navbar />

      {/* HERO */}
      <section className="pw-hero relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:grid-cols-2 md:px-10 lg:py-32">
        <div className="pw-reveal relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF9808]/30 bg-[#FF9808]/10 px-4 py-2 text-sm text-[#FF9808]">
            <Sparkles size={16} />
            AI POWERED ENTERPRISE WORKSPACE
          </div>

          <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight md:text-6xl lg:text-7xl">
            Manage Work.
            <span className="block text-[#FF9808]">
              Empower Teams.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-[#ECCEA8]/70">
            One intelligent workspace to manage tasks, collaborate with
            your team, organize documents and get more done with AI.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/signup"
              className="pw-button inline-flex items-center gap-2 rounded-xl bg-[#FF9808] px-7 py-4 font-semibold text-[#1C1917] transition-all hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(255,152,8,0.25)]"
            >
              Get Started <ArrowRight size={18} />
            </Link>

            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-[#ECCEA8]/20 px-7 py-4 text-[#ECCEA8] transition hover:border-[#FF9808] hover:text-[#FF9808]"
            >
              Explore Features
            </a>
          </div>

          <BackendTest />

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-[#ECCEA8]/60">
            <span className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#FF9808]" />
              Secure Workspace
            </span>
            <span className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#FF9808]" />
              AI Integration
            </span>
            <span className="flex items-center gap-2">
              <Users size={18} className="text-[#FF9808]" />
              Team Collaboration
            </span>
          </div>
        </div>

        {/* HERO PHOTO */}
        <div className="pw-reveal pw-reveal-delay relative">
          <div className="pw-image-glow absolute -inset-5 rounded-3xl bg-[#FF9808]/10 blur-3xl" />

          <div className="pw-float relative overflow-hidden rounded-3xl border border-[#ECCEA8]/10 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=90"
              alt="Team collaborating on a project"
              className="pw-image h-[430px] w-full object-cover md:h-[520px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/10 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6">
              <div className="rounded-2xl border border-white/10 bg-[#1C1917]/80 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#ECCEA8]/60">
                      Team workspace
                    </p>
                    <h3 className="mt-1 text-xl font-semibold">
                      Everything in one place
                    </h3>
                  </div>
                  <div className="rounded-xl bg-[#FF9808]/15 p-3 text-[#FF9808]">
                    <FolderKanban size={25} />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  {["Tasks", "Projects", "AI Assistant"].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#FF9808]/20 bg-[#FF9808]/10 px-3 py-1.5 text-xs text-[#ECCEA8]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pw-floating-card absolute -left-5 top-10 hidden rounded-2xl border border-white/10 bg-[#292421]/90 p-4 shadow-xl backdrop-blur-xl sm:block">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-500/10 p-2 text-green-400">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">Task completed</p>
                <p className="text-xs text-[#ECCEA8]/50">
                  Project milestone
                </p>
              </div>
            </div>
          </div>

          <div className="pw-floating-card pw-floating-card-second absolute -right-4 top-1/2 hidden rounded-2xl border border-white/10 bg-[#292421]/90 p-4 shadow-xl backdrop-blur-xl md:block">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#FF9808]/10 p-2 text-[#FF9808]">
                <BrainCircuit size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Assistant</p>
                <p className="text-xs text-[#ECCEA8]/50">
                  Ready to help
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WORK IMAGE SHOWCASE */}
      <section className="px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="pw-reveal mb-12 text-center">
            <p className="text-sm font-semibold tracking-[0.2em] text-[#FF9808]">
              A BETTER WAY TO WORK
            </p>
            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Work smarter. <span className="text-[#FF9808]">Together.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-[#ECCEA8]/60">
              Bring planning, collaboration and productivity together
              in a workspace built for modern teams.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {workImages.map((item, index) => (
              <article
                key={item.title}
                className={`pw-reveal pw-card group overflow-hidden rounded-2xl border border-[#ECCEA8]/10 bg-[#25211F] ${
                  index === 1 ? "pw-reveal-delay" : ""
                }`}
              >
                <div className="overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="pw-image h-64 w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-3 leading-7 text-[#ECCEA8]/60">
                    {item.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="px-6 py-24 md:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="pw-reveal mb-14 text-center">
            <p className="text-sm font-semibold tracking-[0.2em] text-[#FF9808]">
              FEATURES
            </p>
            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Everything your team needs
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-[#ECCEA8]/60">
              Powerful tools designed to make your daily workflow
              simpler, smarter and more organized.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className={`pw-reveal pw-feature-card group rounded-2xl border border-[#ECCEA8]/10 bg-[#25211F] p-7 transition-all duration-300 hover:-translate-y-2 hover:border-[#FF9808]/40 hover:bg-[#2B2521] ${
                    index % 3 === 1 ? "pw-reveal-delay" : ""
                  }`}
                >
                  <div className="mb-6 inline-flex rounded-xl bg-[#FF9808]/10 p-4 text-[#FF9808] transition group-hover:bg-[#FF9808] group-hover:text-[#1C1917]">
                    <Icon size={28} />
                  </div>

                  <h3 className="text-xl font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-4 leading-7 text-[#ECCEA8]/60">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* IMAGE AND ABOUT */}
      <section
        id="about"
        className="px-6 py-24 md:px-10"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div className="pw-reveal overflow-hidden rounded-3xl border border-[#ECCEA8]/10">
            <img
              src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85"
              alt="Professionals planning and collaborating"
              loading="lazy"
              className="pw-image h-[400px] w-full object-cover md:h-[500px]"
            />
          </div>

          <div className="pw-reveal pw-reveal-delay">
            <p className="text-sm font-semibold tracking-[0.2em] text-[#FF9808]">
              ABOUT PULSEWORKS AI
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">
              One Workspace.
              <span className="block text-[#FF9808]">
                Infinite Possibilities.
              </span>
            </h2>

            <p className="mt-6 leading-8 text-[#ECCEA8]/65">
              PulseWorks AI brings tasks, team collaboration,
              documents and intelligent assistance together.
              Create a workspace where ideas turn into action
              and teams stay focused on what matters.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Organize tasks and projects",
                "Collaborate with your team",
                "Use AI to simplify your workflow",
                "Track productivity and progress",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2
                    size={20}
                    className="shrink-0 text-[#FF9808]"
                  />
                  <span className="text-[#ECCEA8]/80">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/signup"
              className="pw-button mt-9 inline-flex items-center gap-2 rounded-xl bg-[#FF9808] px-7 py-4 font-semibold text-[#1C1917] transition hover:-translate-y-1"
            >
              Get Started <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 md:px-10">
        <div className="pw-reveal mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[#FF9808]/20 bg-gradient-to-br from-[#2B241F] via-[#25211F] to-[#1C1917] px-8 py-16 text-center md:px-16">
          <div className="mx-auto mb-6 inline-flex rounded-2xl bg-[#FF9808]/10 p-4 text-[#FF9808]">
            <Clock3 size={32} />
          </div>

          <h2 className="text-3xl font-bold md:text-5xl">
            Ready to transform
            <span className="block text-[#FF9808]">
              the way you work?
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-[#ECCEA8]/60">
            Start building a smarter, more organized and more
            productive workspace with PulseWorks AI.
          </p>

          <Link
            to="/signup"
            className="pw-button mt-9 inline-flex items-center gap-2 rounded-xl bg-[#FF9808] px-8 py-4 font-semibold text-[#1C1917] transition hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(255,152,8,0.25)]"
          >
            Create Your Workspace <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#ECCEA8]/10 px-6 py-8 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <Clock3 size={24} className="text-[#FF9808]" />
            <span className="font-semibold">PulseWorks AI</span>
          </div>

          <p className="text-center text-sm text-[#ECCEA8]/40">
            © {new Date().getFullYear()} PulseWorks AI. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-[#ECCEA8]/60">
            <a href="#features" className="transition hover:text-[#FF9808]">
              Features
            </a>
            <a href="#about" className="transition hover:text-[#FF9808]">
              About
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default Home;
