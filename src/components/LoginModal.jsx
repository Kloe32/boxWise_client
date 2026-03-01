import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const LoginModal = ({
  isOpen,
  mode,
  form,
  errors,
  onClose,
  onSubmit,
  onChange,
  onToggleMode,
}) => {
  if (!isOpen) return null;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-950 p-6 text-white shadow-2xl">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-40 w-80 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
        <div className="text-center">
          <h3 className="text-3xl font-primary-bold">
            {mode === "login" ? "Sign in to continue" : "Create your account"}
          </h3>
          <p className="mt-2 text-lg text-white/60">
            {mode === "login"
              ? "Log in to reserve your unit"
              : "Sign up to reserve your unit"}
          </p>
        </div>

        <form className="relative mt-6 space-y-4" onSubmit={onSubmit}>
          {mode === "signup" && (
            <div>
              <label className="text-sm text-white/70">Full name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(event) => onChange("full_name", event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white outline-none ring-1 ring-transparent transition focus:border-primary/60 focus:ring-primary/40"
                placeholder="Jane Doe"
              />
              {errors.full_name && (
                <p className="mt-2 text-xs text-red-500">{errors.full_name}</p>
              )}
            </div>
          )}

          {mode === "login" ? (
            <div>
              <label className="text-sm text-white/70">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(event) => onChange("email", event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white outline-none ring-1 ring-transparent transition focus:border-primary/60 focus:ring-primary/40"
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="mt-2 text-xs text-red-500">{errors.email}</p>
              )}
              {errors.login && (
                <p className="mt-2 text-xs text-red-500">{errors.login}</p>
              )}
            </div>
          ) : (
            <div>
              <label className="text-sm text-white/70">Phone number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(event) => onChange("phone", event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white outline-none ring-1 ring-transparent transition focus:border-primary/60 focus:ring-primary/40"
                placeholder="1234 5678"
              />
              {errors.phone && (
                <p className="mt-2 text-xs text-red-500">{errors.phone}</p>
              )}
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label className="text-sm text-white/70">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(event) => onChange("email", event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white outline-none ring-1 ring-transparent transition focus:border-primary/60 focus:ring-primary/40"
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="mt-2 text-xs text-red-500">{errors.email}</p>
              )}
            </div>
          )}

          <div>
            <label className="text-sm text-white/70">Password</label>
            <div className="mt-2 flex h-12 items-center rounded-xl border border-white/15 bg-white/5 px-4 text-sm">
              <input
                type={isPasswordVisible ? "text" : "password"}
                value={form.password}
                onChange={(event) => onChange("password", event.target.value)}
                className="w-full bg-transparent text-white outline-none"
                placeholder="••••••••"
              />
              <span
                className="text-white/50 cursor-pointer"
                onClick={() => setIsPasswordVisible((prev) => !prev)}
              >
                {isPasswordVisible ? (
                  <FaEyeSlash size={16} className="text-white/50" />
                ) : (
                  <FaEye size={16} className="text-white/50" />
                )}
              </span>
            </div>
            {errors.password && (
              <p className="mt-2 text-xs text-red-500">{errors.password}</p>
            )}
          </div>

          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-white/15 px-4 py-2.5 text-sm text-white/70 hover:border-white/30"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 cursor-pointer rounded-xl bg-primary px-4 py-2.5 text-sm text-white shadow-lg shadow-primary/30 hover:bg-primary/80"
            >
              {mode === "login" ? "Sign in & Continue" : "Create account"}
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-white/60">
          <button
            type="button"
            onClick={() => onToggleMode(mode === "login" ? "signup" : "login")}
            className="underline cursor-pointer hover:text-white "
          >
            {mode === "login"
              ? "Create an account"
              : "Already have an account?"}
          </button>
          <button
            type="button"
            className="underline cursor-pointer hover:text-white "
          >
            Forgot password?
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
