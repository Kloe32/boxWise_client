import React from "react";
import { NavLink } from "react-router-dom";
import logo from "/logo.png";
const Footer = () => {
  return (
    <footer className="mt-10 font-primary z-10 rounded-2xl sm:rounded-3xl bg-accent2 border border-white/10 px-4 sm:px-6 py-6 sm:py-8 text-white/70">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <img src={logo} alt="" className="w-25" />

          <p className="max-w-xs text-lg text-white/60">
            Secure, flexible storage with instant booking.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-4 sm:gap-6 text-base sm:text-lg text-white/80">
          <NavLink
            to="/find-unit"
            className="hover:text-white transition-colors"
          >
            Find Unit
          </NavLink>
          <NavLink
            to="/#how-it-works"
            className="hover:text-white transition-colors"
          >
            How it works
          </NavLink>
          <NavLink to="/contact" className="hover:text-white transition-colors">
            Contact Us
          </NavLink>
          <NavLink to="/#faq" className="hover:text-white transition-colors">
            FAQ
          </NavLink>
        </nav>
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-md sm:flex-row sm:items-center">
        <span>©2026 BoxWise. All rights reserved.</span>
      </div>
    </footer>
  );
};

export default Footer;
