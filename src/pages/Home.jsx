
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import {
  Zap,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Users,
  ClipboardList,
  BrainCircuit,
  FileText,
  BarChart3,
  MessageSquare,
  CheckCircle2,
  FolderKanban,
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
      "Protect organizational data with secure authentication and role-based permissions.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Stay connected through activity feeds, notifications and team communication.",
  },
];

function Home() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#1C1917] text-[#ECCEA8]">

      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#5A4638] bg-[#211B17]">

        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] rounded-full bg-[#C17A45]/20 blur-[150px] pointer-events-none" />

        <div className="relative w-full max-w-[1440px] mx-auto px-6 md:px-10 xl:px-16 py-16 lg:py-24">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16 items-center">

            {/* LEFT HERO CONTENT */}
            <div className="w-full max-w-[600px] mx-auto lg:mx-0 text-left">

              <div className="inline-flex items-center gap-2 rounded-full border border-[#FF9808]/30 bg-[#494848]/30 px-4 py-2 text-xs font-bold tracking-widest text-[#FF9808]">
                <Sparkles size={15} />
                AI POWERED ENTERPRISE WORKSPACE
              </div>

              <h1 className="mt-8 text-[clamp(2.8rem,5vw,4.5rem)] font-bold leading-[1.12] tracking-tight text-[#FFF8EF]">
                <span className="block whitespace-nowrap">
                  Manage Work.
                </span>

                <span className="block whitespace-nowrap bg-gradient-to-r from-[#FF9808] to-[#ECCEA8] bg-clip-text text-transparent">
                  Empower Teams.
                </span>
              </h1>

              <p className="mt-7 max-w-[540px] text-base md:text-lg leading-8 text-[#A98585]">
                PulseWorks AI brings your projects, tasks and teams
                together in one intelligent workspace. Simplify
                collaboration, automate workflows and transform
                the way your team works.
              </p>

              {/* BUTTONS */}
              <div className="flex flex-wrap items-center gap-4 mt-9">

                <Link
                  to="/signup"
                  className="inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#FF9808] to-[#ECCEA8] px-7 py-4 font-bold text-[#494848] shadow-lg shadow-[#FF9808]/10 transition duration-300 hover:scale-105"
                >
                  Get Started
                  <ArrowRight size={19} />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#A98585]/50 px-7 py-4 text-[#ECCEA8] transition hover:border-[#FF9808] hover:bg-[#494848]/40"
                >
                  Explore Features
                </a>

              </div>

              {/* TRUST POINTS */}
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-4">

                {[
                  "Secure Workspace",
                  "AI Integration",
                  "Real-Time Collaboration",
                ].map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-2 text-sm text-[#D5C1A9]"
                  >
                    <CheckCircle2 size={17} className="shrink-0 text-[#FF9808]" />
                    {item}
                  </span>
                ))}

              </div>

            </div>

            {/* RIGHT DASHBOARD PREVIEW */}
            <div className="relative w-full max-w-[650px] mx-auto">

              <div className="absolute inset-0 rounded-full bg-[#FF9808]/10 blur-[100px]" />

              <div className="relative overflow-hidden rounded-2xl border border-[#494848] bg-[#282320] shadow-2xl">

                {/* Dashboard Header */}
                <div className="flex items-center justify-between border-b border-[#494848] p-5">

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#494848] p-2">
                      <Zap size={23} fill="#FF9808" className="text-[#FF9808]" />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#FFF8EF]">
                        PulseWorks Workspace
                      </h3>
                      <p className="text-xs text-[#A98585]">
                        Enterprise Dashboard
                      </p>
                    </div>
                  </div>

                  <span className="flex items-center gap-2 text-xs text-[#FF9808]">
                    <span className="h-2 w-2 rounded-full bg-[#FF9808]" />
                    Live Preview
                  </span>

                </div>

                <div className="p-5 md:p-7">

                  {/* Overview */}
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs tracking-widest text-[#A98585]">
                        OVERVIEW
                      </p>
                      <h3 className="mt-1 text-2xl font-bold text-[#ECCEA8]">
                        Your Workspace
                      </h3>
                    </div>

                    <Users size={25} className="text-[#FF9808]" />
                  </div>

                  {/* Statistics Cards */}
                  <div className="grid grid-cols-2 gap-4">

                    <div className="rounded-xl border border-[#494848] bg-[#382F29] p-5">
                      <ClipboardList size={25} className="text-[#FF9808]" />
                      <h4 className="mt-4 text-xl font-bold text-[#FFF8EF]">
                        Tasks
                      </h4>
                      <p className="mt-1 text-sm text-[#A98585]">
                        Task Management
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#494848] bg-[#382F29] p-5">
                      <FolderKanban size={25} className="text-[#FF9808]" />
                      <h4 className="mt-4 text-xl font-bold text-[#FFF8EF]">
                        Projects
                      </h4>
                      <p className="mt-1 text-sm text-[#A98585]">
                        Project Tracking
                      </p>
                    </div>

                  </div>

                  {/* Activity */}
                  <div className="mt-7">

                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="font-semibold text-[#ECCEA8]">
                        Workspace Activity
                      </h4>
                      <span className="text-xs text-[#FF9808]">
                        Live Updates
                      </span>
                    </div>

                    <div className="space-y-3">

                      {[
                        {
                          icon: BrainCircuit,
                          title: "AI Assistant",
                          sub: "Intelligent productivity",
                        },
                        {
                          icon: MessageSquare,
                          title: "Team Communication",
                          sub: "Stay connected",
                        },
                        {
                          icon: ShieldCheck,
                          title: "Secure Workspace",
                          sub: "Protected organization data",
                        },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.title}
                            className="flex items-center gap-4 rounded-xl border border-[#494848] bg-[#382F29] p-4"
                          >
                            <Icon size={23} className="shrink-0 text-[#FF9808]" />

                            <div className="flex-1">
                              <p className="text-sm font-semibold text-[#ECCEA8]">
                                {item.title}
                              </p>
                              <p className="mt-1 text-xs text-[#A98585]">
                                {item.sub}
                              </p>
                            </div>

                            <CheckCircle2 size={19} className="text-[#FF9808]" />
                          </div>
                        );
                      })}

                    </div>
                  </div>

                </div>
              </div>

              {/* AI Badge */}
              <div className="relative sm:absolute sm:-bottom-5 sm:-left-5 mt-4 sm:mt-0 inline-flex items-center gap-3 rounded-xl border border-[#A98585]/40 bg-[#30251F] p-4 shadow-xl">
                <Sparkles size={24} className="text-[#FF9808]" />
                <div>
                  <p className="text-sm font-bold text-[#ECCEA8]">
                    Powered by AI
                  </p>
                  <p className="text-xs text-[#A98585]">
                    Smarter workflows
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        id="features"
        className="bg-[#282320] px-6 md:px-10 xl:px-16 py-20 lg:py-24"
      >

        <div className="mx-auto max-w-[1440px]">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <span className="text-xs font-bold tracking-[4px] text-[#FF9808]">
              OUR FEATURES
            </span>

            <h2 className="mt-5 text-3xl font-bold text-[#FFF8EF] md:text-5xl">
              Everything Your Team Needs
            </h2>

            <p className="mt-5 leading-7 text-[#A98585]">
              Powerful tools designed to make task management,
              communication and business operations easier.
            </p>

          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-[#494848] bg-[#211B17] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#FF9808] hover:shadow-xl hover:shadow-[#FF9808]/5"
                >

                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#494848] text-[#FF9808] transition duration-300 group-hover:bg-gradient-to-r group-hover:from-[#FF9808] group-hover:to-[#ECCEA8] group-hover:text-[#494848]">
                    <Icon size={26} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-[#ECCEA8]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#A98585]">
                    {feature.description}
                  </p>

                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="bg-[#1C1917] px-6 md:px-10 py-24"
      >

        <div className="mx-auto max-w-4xl text-center">

          <span className="text-xs font-bold tracking-[4px] text-[#FF9808]">
            ABOUT PULSEWORKS AI
          </span>

          <h2 className="mt-5 text-3xl font-bold text-[#FFF8EF] md:text-5xl">
            One Workspace.
            <span className="mt-2 block bg-gradient-to-r from-[#FF9808] to-[#ECCEA8] bg-clip-text text-transparent">
              Infinite Possibilities.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-3xl leading-8 text-[#A98585]">
            PulseWorks AI is an intelligent enterprise workspace
            designed to simplify organizational activities. It
            combines task management, AI-powered assistance,
            document management and team collaboration into one
            centralized platform.
          </p>

          <Link
            to="/signup"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#FF9808] to-[#ECCEA8] px-8 py-4 font-bold text-[#494848] transition hover:scale-105"
          >
            Get Started
            <ArrowRight size={19} />
          </Link>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#5A4638] bg-[#282320] px-6 md:px-10 py-8">

        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-5 md:flex-row">

          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-[#ECCEA8]">
            <Zap size={24} fill="#FF9808" className="text-[#FF9808]" />
            PulseWorks <span className="text-[#FF9808]">AI</span>
          </Link>

          <p className="text-xs text-[#A98585]">
            © 2026 PulseWorks AI. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm">
            <Link to="/login" className="text-[#ECCEA8] transition hover:text-[#FF9808]">
              Login
            </Link>

            <Link to="/signup" className="text-[#ECCEA8] transition hover:text-[#FF9808]">
              Register
            </Link>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default Home;
