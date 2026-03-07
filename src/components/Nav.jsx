import { useEffect, useRef, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { navItems } from "../config/constants";
import {
  FiChevronDown,
  FiCalendar,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";
import logo from "/logo.png";
import { useUser } from "../contexts/UserContext";
const Nav = () => {
  const { userData, logout } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    window.location.reload();
  };

  return (
    <div className="inset-x-0 top-0 z-15 font-primary flex justify-center">
      <div className="flex bg-accent2 w-full py-4 px-4 sm:px-6 md:px-10 rounded-2xl md:rounded-full text-white text-2xl justify-between items-center shadow-md shadow-white/25">
        <NavLink to="/">
          <img src={logo} alt="" className="w-20 sm:w-24" />
        </NavLink>

        {/* Desktop nav links */}
        <div className="hidden lg:flex justify-center items-center gap-10">
          {navItems.map((nav, index) => (
            <NavLink
              key={index}
              to={nav?.path}
              className={({ isActive }) =>
                `${isActive ? "bg-accent/50" : ""} px-8 py-3 rounded-2xl`
              }
            >
              {nav?.name}
            </NavLink>
          ))}
        </div>

        {/* Desktop right section */}
        <div className="hidden lg:flex justify-center items-center gap-10">
          {!userData && (
            <NavLink to="/login" className="cursor-pointer hover:underline">
              Login / Sign Up
            </NavLink>
          )}
          {userData && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 bg-accent/50 px-6 py-2.5 rounded-2xl text-white hover:bg-accent/60 transition-colors"
              >
                <span className="text-md font-primary-bold">
                  {userData.full_name || "Account"}
                </span>
                <FiChevronDown
                  className={`transition-transform ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-accent2 border border-white/10 rounded-2xl shadow-lg shadow-black/40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-lg text-white/70 font-roboto">
                      Signed in as
                    </p>
                    <p className="text-lg text-white font-primary-bold">
                      {userData.full_name || "Account"}
                    </p>
                  </div>
                  <div className="flex flex-col">
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-lg text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <FiCalendar />
                      View bookings
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-lg text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <FiUser />
                      View profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-3 text-lg text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 transition-colors"
                    >
                      <FiLogOut />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile hamburger button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden text-white/80 hover:text-white p-2"
        >
          {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div
        className={`lg:hidden fixed top-0 right-0 z-50 h-full w-72 bg-accent2 border-l border-white/10 shadow-2xl shadow-black/60 transform transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <NavLink to="/" onClick={() => setMobileOpen(false)}>
            <img src={logo} alt="" className="w-20" />
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-white/70 hover:text-white p-1"
          >
            <FiX size={22} />
          </button>
        </div>

        <div className="flex flex-col gap-1 p-4 overflow-y-auto h-[calc(100%-70px)]">
          {navItems.map((nav, index) => (
            <NavLink
              key={index}
              to={nav?.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `${isActive ? "bg-accent/50" : "hover:bg-white/5"} px-4 py-3 rounded-xl text-lg text-white transition-colors`
              }
            >
              {nav?.name}
            </NavLink>
          ))}

          <div className="border-t border-white/10 mt-3 pt-3">
            {!userData ? (
              <NavLink
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 rounded-xl text-lg text-white hover:bg-white/5 transition-colors"
              >
                Login / Sign Up
              </NavLink>
            ) : (
              <>
                <div className="px-4 py-2">
                  <p className="text-sm text-white/50 font-roboto">
                    Signed in as
                  </p>
                  <p className="text-lg font-primary-bold">
                    {userData.full_name || "Account"}
                  </p>
                </div>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-lg text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <FiCalendar size={18} />
                  View bookings
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-lg text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <FiUser size={18} />
                  View profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-lg text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 transition-colors"
                >
                  <FiLogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Nav;
