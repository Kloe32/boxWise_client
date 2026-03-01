import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiMail,
  FiLock,
  FiUser,
  FiPhone,
  FiArrowRight,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import axiosInstance from "../config/axiosInstance";
import { storeItemToLocalStorage } from "../helper/helper";
import { STORAGE_KEY } from "../config/config";
import { useUser } from "../contexts/UserContext";

const Login = () => {
  const navigate = useNavigate();
  const { userData, setUserData } = useUser();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (userData) {
      navigate("/dashboard", { replace: true });
    }
  }, [userData, navigate]);

  const validateLogin = () => {
    const errs = {};
    if (!loginData.email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(loginData.email))
      errs.email = "Enter a valid email";
    if (!loginData.password) errs.password = "Password is required";
    else if (loginData.password.length < 6)
      errs.password = "Must be at least 6 characters";
    return errs;
  };

  const validateSignup = () => {
    const errs = {};
    if (!signupData.name.trim()) errs.name = "Full name is required";
    if (!signupData.phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{7,15}$/.test(signupData.phone.replace(/[\s\-()]/g, "")))
      errs.phone = "Enter a valid phone number";
    if (!signupData.email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(signupData.email))
      errs.email = "Enter a valid email";
    if (!signupData.password) errs.password = "Password is required";
    else if (signupData.password.length < 6)
      errs.password = "Must be at least 6 characters";
    return errs;
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors =
      activeTab === "login" ? validateLogin() : validateSignup();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      const data = activeTab === "login" ? loginData : signupData;
      const response = await axiosInstance.post(
        activeTab === "login" ? "/user/login" : "/user/signup",
        data,
      );
      console.log(response.data.data);
      if (response.data.success) {
        storeItemToLocalStorage(STORAGE_KEY.TOKEN, response.data.data.token);
        storeItemToLocalStorage(STORAGE_KEY.USER_DATA, response.data.data.user);
        setUserData(response.data.data.user);
        navigate("/dashboard");
      } else {
        setErrors({ login: response.data.message || "An error occurred" });
      }
    } catch (error) {
      console.log("Login/SignUp Error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setErrors({});
    setShowPassword(false);
  };

  const inputClasses = (field) =>
    `w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/[0.04] border text-white placeholder-white/25 font-roboto text-base outline-none transition-all duration-200 focus:bg-white/[0.07] focus:border-primary focus:ring-1 focus:ring-primary/30 ${
      errors[field] ? "border-red-500/70" : "border-white/[0.08]"
    }`;

  return (
    <div className="flex-1 flex items-center font-primary justify-center px-4 py-10">
      <div className="w-full max-w-110">
        {/* Glow Effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 sm:w-125 sm:h-125 bg-primary/4 rounded-full blur-[120px]" />
        </div>

        {/* Header */}
        <div className="text-center mb-8 relative">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-primary-bold text-white leading-tight">
            {activeTab === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-white/40 mt-2.5 font-roboto text-base">
            {activeTab === "login"
              ? "Sign in to manage your storage units"
              : "Join BoxWise and start storing smarter"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="relative flex bg-white/4 rounded-xl p-1 mb-8 border border-white/6 text-white">
          <div
            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-primary/15 border border-primary/30 rounded-lg transition-all duration-300 ease-out ${
              activeTab === "signup" ? "left-[calc(50%+2px)]" : "left-1"
            }`}
          />
          <button
            type="button"
            onClick={() => switchTab("login")}
            className={`relative z-10 flex-1 py-2.5 text-lg font-primary-bold rounded-lg transition-colors duration-200 ${
              activeTab === "login"
                ? "text-primary"
                : "text-white/ hover:text-white/55"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchTab("signup")}
            className={`relative z-10 flex-1 py-2.5 text-lg font-primary-bold rounded-lg transition-colors duration-200 ${
              activeTab === "signup"
                ? "text-primary"
                : "text-white hover:text-white/55"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="relative bg-white/3 border border-white/[0.07] rounded-2xl p-7 backdrop-blur-sm"
        >
          <div className="space-y-4">
            {/* ── Sign Up Fields ── */}
            {activeTab === "signup" && (
              <>
                {/* Full Name */}
                <div>
                  <label className="block text-sm text-white/50 mb-1.5 font-roboto uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 text-lg" />
                    <input
                      type="text"
                      name="name"
                      value={signupData.name}
                      onChange={handleSignupChange}
                      placeholder="John Cena"
                      className={inputClasses("name")}
                    />
                  </div>
                  {errors.name && (
                    <p className="text-red-400 text-sm mt-1.5 flex items-center gap-1">
                      <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-sm text-white/50 mb-1.5 font-roboto uppercase tracking-wider">
                    Phone Number
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 text-lg" />
                    <input
                      type="tel"
                      name="phone"
                      value={signupData.phone}
                      onChange={handleSignupChange}
                      placeholder="+65 1234 5678"
                      className={inputClasses("phone")}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-400 text-sm mt-1.5 flex items-center gap-1">
                      <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
                      {errors.phone}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* ── Email (shared) ── */}
            <div>
              <label className="block text-sm text-white/50 mb-1.5 font-roboto uppercase tracking-wider">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 text-lg" />
                <input
                  type="email"
                  name="email"
                  value={
                    activeTab === "login" ? loginData.email : signupData.email
                  }
                  onChange={
                    activeTab === "login"
                      ? handleLoginChange
                      : handleSignupChange
                  }
                  placeholder="you@example.com"
                  className={inputClasses("email")}
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-sm mt-1.5 flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* ── Password (shared) ── */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm text-white/50 font-roboto uppercase tracking-wider">
                  Password
                </label>
                {activeTab === "login" && (
                  <Link
                    to="/forgot-password"
                    className="text-sm text-primary/70 hover:text-primary transition-colors font-roboto"
                  >
                    Forgot?
                  </Link>
                )}
              </div>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25 text-lg" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={
                    activeTab === "login"
                      ? loginData.password
                      : signupData.password
                  }
                  onChange={
                    activeTab === "login"
                      ? handleLoginChange
                      : handleSignupChange
                  }
                  placeholder="••••••••"
                  className={`${inputClasses("password")} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/50 transition-colors"
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-sm mt-1.5 flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
                  {errors.password}
                </p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="group w-full mt-7 py-3.5 rounded-xl bg-primary text-white font-primary-bold text-lg tracking-wide hover:bg-primary/90 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>
                  {activeTab === "login"
                    ? "Signing in..."
                    : "Creating account..."}
                </span>
              </div>
            ) : (
              <>
                <span>
                  {activeTab === "login" ? "Sign In" : "Create Account"}
                </span>
                <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mt-6">
            <div className="flex-1 h-px bg-white/6" />
            <span className="text-xs text-white/20 font-roboto uppercase tracking-widest">
              or
            </span>
            <div className="flex-1 h-px bg-white/6" />
          </div>

          {/* Toggle Prompt */}
          <p className="text-center text-white/35 text-lg font-roboto mt-5">
            {activeTab === "login"
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              type="button"
              onClick={() =>
                switchTab(activeTab === "login" ? "signup" : "login")
              }
              className="text-primary cursor-pointer hover:text-accent transition-colors font-primary-bold"
            >
              {activeTab === "login" ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
