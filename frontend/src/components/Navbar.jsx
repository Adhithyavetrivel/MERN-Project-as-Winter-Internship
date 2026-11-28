
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function Navbar() {
  return (
    <nav className="w-full bg-[#171615] border-b border-[#494848] px-6 md:px-12 py-5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <img
            src="/pulseworks-logo.png"
            alt="PulseWorks AI Logo"
            className="pulseworks-logo"
          />

          <span className="text-[#ECCEA8]">
            PulseWorks <span className="text-[#FF9808]">AI</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className="text-[#ECCEA8] hover:text-[#FF9808]"
          >
            Features
          </a>

          <a
            href="#about"
            className="text-[#ECCEA8] hover:text-[#FF9808]"
          >
            About
          </a>
        </div>

        {/* Authentication Buttons */}
        <div className="flex items-center gap-3">

          <Link to="/login">
            <button className="px-5 py-2 rounded-lg border border-[#A98585] text-[#ECCEA8] hover:bg-[#494848] transition">
              Login
            </button>
          </Link>

          <Link to="/signup">
            <button className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-[#FF9808] to-[#ECCEA8] text-[#494848] font-bold hover:opacity-90 transition">
              Sign Up
              <ArrowUpRight size={17} />
            </button>
          </Link>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;
