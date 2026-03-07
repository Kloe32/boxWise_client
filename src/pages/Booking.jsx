import React, { useState, useEffect } from "react";
import { API_ROUTES } from "../config/config";
import medium from "../assets/img/medium.png";
import small from "../assets/img/small.png";
import large from "../assets/img/large.png";
import { FaChevronDown } from "react-icons/fa";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import LoginModal from "../components/LoginModal";
import { useUser } from "../contexts/UserContext";
import axiosInstance from "../config/axiosInstance";
import { storeItemToLocalStorage } from "../helper/helper";
import { STORAGE_KEY } from "../config/config";
import { useNavigate } from "react-router-dom";
const Booking = () => {
  const { userData, setUserData } = useUser();
  const [unitTypes, setUnitTypes] = useState([]);
  const [sizeFilter, setSizeFilter] = useState("all");
  const [currentStep, setCurrentStep] = useState(1);
  const [maxStepReached, setMaxStepReached] = useState(1);
  const [selectedUnitType, setSelectedUnitType] = useState(null);
  const [moveInDate, setMoveInDate] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [duration, setDuration] = useState("");
  const [receipt, setReceipt] = useState({});
  const [errors, setErrors] = useState({});
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMakingBooking, setIsMakingBooking] = useState(false);
  const [authMode, setAuthMode] = useState(userData ? "login" : "signup");
  const [authForm, setAuthForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    password: "",
  });
  const [authErrors, setAuthErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("pay-at-office");
  const [addressForm, setAddressForm] = useState({
    addressLine1: "",
    addressLine2: "",
    region: "",
    postalCode: "",
  });
  const navigate = useNavigate();
  const formatAddress = () => {
    const { addressLine1, addressLine2, region, postalCode } = addressForm;
    return `${addressLine1}${addressLine2 ? ", " + addressLine2 : ""}, ${region}, Singapore ${postalCode}`;
  };

  const parseAddressString = (address) => {
    if (!address || typeof address !== "string") return null;
    const parts = address
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length < 3) {
      return {
        addressLine1: address,
        addressLine2: "",
        region: "",
        postalCode: "",
      };
    }
    const lastPart = parts[parts.length - 1];
    const region = parts[parts.length - 2] || "";
    const addressLine1 = parts[0] || "";
    const addressLine2 = parts.length >= 4 ? parts[1] : "";
    const postalCode = lastPart.replace(/^Singapore\s*/i, "").trim();
    return { addressLine1, addressLine2, region, postalCode };
  };

  const extractAddressFromUser = (data) => {
    if (!data) return null;
    if (typeof data.address === "object" && data.address !== null) {
      const { addressLine1, addressLine2, region, postalCode } = data.address;
      return { addressLine1, addressLine2, region, postalCode };
    }
    if (data.addressLine1 || data.region || data.postalCode) {
      return {
        addressLine1: data.addressLine1 || "",
        addressLine2: data.addressLine2 || "",
        region: data.region || "",
        postalCode: data.postalCode || "",
      };
    }
    return parseAddressString(data.address);
  };

  const isAddressFormEmpty = () => {
    const { addressLine1, addressLine2, region, postalCode } = addressForm;
    return !addressLine1 && !addressLine2 && !region && !postalCode;
  };

  const isAddressComplete = () => {
    const { addressLine1, region, postalCode } = addressForm;
    return Boolean(addressLine1 && region && postalCode);
  };

  const normalizeAddress = (address) => {
    if (!address) return "";
    if (typeof address === "string") return address.trim();
    if (typeof address === "object") {
      const { addressLine1, addressLine2, region, postalCode } = address;
      return `${addressLine1 || ""}${addressLine2 ? ", " + addressLine2 : ""}, ${region || ""}, Singapore ${postalCode || ""}`.trim();
    }
    return "";
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get(API_ROUTES.GET_UNIT_TYPE_URL);
        console.log(response.data.data);
        setUnitTypes(response.data.data);
      } catch (error) {
        console.error("Error fetching unit types:", error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!userData || !isAddressFormEmpty()) return;
    const extracted = extractAddressFromUser(userData);
    if (!extracted) return;
    setAddressForm((prev) => ({
      ...prev,
      addressLine1: extracted.addressLine1 || "",
      addressLine2: extracted.addressLine2 || "",
      region: extracted.region || "",
      postalCode: extracted.postalCode || "",
    }));
  }, [userData]);
  const getImageForUnitType = (typeName) => {
    switch (typeName.toLowerCase()) {
      case "small":
        return small;
      case "medium":
        return medium;
      case "large":
        return large; // Replace with large image when available
      default:
        return small; // Default image if type is unknown
    }
  };
  const steps = [
    { step: 1, title: "Pick a unit type" },
    { step: 2, title: "Choose Date" },
    { step: 3, title: "Confirm & Book" },
  ];
  const durationOptions = [
    { value: "3", label: "3 months" },
    { value: "6", label: "6 months" },
    { value: "12", label: "12 months" },
  ];
  const fitsItems = {
    small: ["Luggage & boxes", "Seasonal items", "Small electronics"],
    medium: ["Single-room furniture", "Appliances", "Bicycle or sports gear"],
    large: ["Full household move", "Office equipment", "Bulky furniture sets"],
  };
  const formatDateISO = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 10);
  const minDateString = formatDateISO(today);
  const maxDateString = formatDateISO(maxDate);

  const handleSelectUnit = (type) => {
    if (type?.available_units.length === 0) return;
    console.log(type);
    setSelectedUnitType(type);
    scrollTo({ top: 150, behavior: "smooth" });
    setCurrentStep(2);
    setMaxStepReached((prev) => Math.max(prev, 2));
  };

  const handleSelectDate = (date) => {
    if (!date) return;
    setSelectedDate(date);
    setMoveInDate(formatDateISO(date));
    if (errors.moveInDate) {
      setErrors((prev) => ({ ...prev, moveInDate: null }));
    }
    setIsCalendarOpen(false);
  };

  const calculateEndDate = () => {
    if (!moveInDate || !duration) return "";
    const months = parseInt(duration, 10);
    if (Number.isNaN(months)) return "";
    const end = new Date(moveInDate);
    end.setMonth(end.getMonth() + months);
    return formatDateISO(end);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!moveInDate) {
      nextErrors.moveInDate = "Move-in date is required.";
    } else if (moveInDate < minDateString || moveInDate > maxDateString) {
      nextErrors.moveInDate = "Move-in date must be within the next 10 days.";
    }
    if (!duration) nextErrors.duration = "Please select a duration.";
    if (!selectedUnitType) nextErrors.unit = "Please select a unit.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
  const validateAddressForm = () => {
    const nextErrors = {};
    if (!addressForm.addressLine1)
      nextErrors.addressLine1 = "Address Line 1 is required.";
    if (!addressForm.region) nextErrors.region = "Region is required.";
    if (!addressForm.postalCode)
      nextErrors.postalCode = "Postal Code is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateAuthForm = () => {
    const nextErrors = {};
    if (authMode === "login") {
      if (!authForm.email) nextErrors.email = "Email is required.";
    } else {
      if (!authForm.full_name) nextErrors.full_name = "Full name is required.";
      if (!authForm.phone) nextErrors.phone = "Phone is required.";
      if (!authForm.email) nextErrors.email = "Email is required.";
    }
    if (!authForm.password) nextErrors.password = "Password is required.";
    setAuthErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChooseDate = async () => {
    if (!validateForm()) return;
    if (!userData) {
      setIsAuthModalOpen(true);
      return;
    }
    await fetchReceiptPreview();
    setCurrentStep(3);
    setMaxStepReached((prev) => Math.max(prev, 3));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!validateAuthForm()) return;
    try {
      const endpoint = authMode === "login" ? "/user/login" : "/user/signup";
      const payload =
        authMode === "login"
          ? {
              email: authForm.email,
              password: authForm.password,
            }
          : {
              name: authForm.full_name,
              phone: authForm.phone,
              email: authForm.email,
              password: authForm.password,
            };
      const response = await axiosInstance.post(endpoint, payload);
      if (response.data?.success) {
        storeItemToLocalStorage(STORAGE_KEY.TOKEN, response.data.data.token);
        storeItemToLocalStorage(STORAGE_KEY.USER_DATA, response.data.data.user);
        setUserData(response.data.data.user);
        setAuthErrors({});
        setIsAuthModalOpen(false);
        await fetchReceiptPreview();
        setCurrentStep(3);
        setMaxStepReached((prev) => Math.max(prev, 3));
      } else {
        setAuthErrors({
          login:
            response.data?.message ||
            "Unable to authenticate. Please try again.",
        });
      }
    } catch (error) {
      setAuthErrors({
        login: "Unable to authenticate. Please try again.",
      });
    }
  };

  const handleAuthChange = (field, value) => {
    setAuthForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggleAuthMode = (nextMode) => {
    setAuthMode(nextMode);
    setAuthErrors({});
  };

  const fetchReceiptPreview = async () => {
    try {
      const response = await axiosInstance.get(
        `/unit-type/receipt-preview/${selectedUnitType.id}?duration=${duration}`,
      );
      if (response.data?.success) {
        setReceipt(response.data.data);
        return response.data.data;
      }
    } catch (error) {
      console.error("Error fetching receipt preview:", error);
    }
  };
  const handleAddressSubmit = async () => {
    if (!validateAddressForm()) return;
    if (isAddressComplete()) {
      const currentAddress = normalizeAddress(userData?.address);
      const nextAddress = normalizeAddress(formatAddress());
      if (currentAddress && currentAddress === nextAddress) return;
      try {
        const response = await axiosInstance.put(`user/${userData.id}`, {
          address: formatAddress(),
        });
        const updatedUser = response.data?.data?.user || {
          ...userData,
          address: formatAddress(),
        };
        storeItemToLocalStorage(STORAGE_KEY.USER_DATA, updatedUser);
        setUserData(updatedUser);
      } catch (error) {
        console.log("Error Updating Address", error);
      }
    }
  };
  const handleBooking = async (e) => {
    e.preventDefault();
    if (!userData) {
      setIsAuthModalOpen(true);
      return;
    }
    if (!validateAddressForm()) {
      return;
    }
    setIsMakingBooking(true);
    try {
      const response = await axiosInstance.post(API_ROUTES.CREATE_BOOKING, {
        unit_id: selectedUnitType.available_units[0]?.id,
        start_date: moveInDate,
        duration: Number(duration),
        method: paymentMethod,
      });
      if (response.data?.success) {
        handleAddressSubmit();
        navigate("/dashboard");
      } else {
        console.error(
          "Booking failed:",
          response.data?.message || "Unknown error",
        );
      }
    } catch (error) {
      console.error("Error during booking:", error);
    } finally {
      setIsMakingBooking(false);
    }
  };

  return (
    <div className="w-full px-2 pb-14 pt-6 sm:pt-8 text-white">
      <h1 className="text-2xl sm:text-3xl font-primary-bold md:text-4xl">
        Reserve your unit in minutes
      </h1>

      <div className="mt-6 sm:mt-8 rounded-3xl border border-white/15 bg-accent2 p-3 sm:p-5">
        <div className="flex items-center justify-center gap-0">
          {steps.map((item, index) => {
            const status =
              currentStep === item.step
                ? "In progress"
                : currentStep > item.step
                  ? "Completed"
                  : "Upcoming";
            const isCompleted = status === "Completed";
            const isActive = status === "In progress";
            const isClickable =
              item.step <= maxStepReached && item.step !== currentStep;
            const handleClick = () => {
              if (!isClickable) return;
              setCurrentStep(item.step);
            };
            return (
              <React.Fragment key={item.step}>
                {/* Mobile: circles only */}
                <div className="flex items-center md:hidden">
                  <button
                    type="button"
                    onClick={handleClick}
                    disabled={!isClickable}
                    className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border-2 text-lg sm:text-xl font-roboto font-bold transition-all ${
                      isCompleted
                        ? "border-primary bg-primary text-white"
                        : isActive
                          ? "border-primary bg-primary/20 text-white"
                          : "border-white/20 bg-slate-800/50 text-white/40"
                    } ${isClickable ? "cursor-pointer hover:scale-110 hover:ring-2 hover:ring-primary/40" : ""}`}
                  >
                    {isCompleted ? "✓" : item.step}
                  </button>
                </div>

                {/* Desktop: full breadcrumb items */}
                <button
                  type="button"
                  onClick={handleClick}
                  disabled={!isClickable}
                  className={`hidden md:flex items-center gap-3 rounded-2xl border px-5 py-3 transition-all ${
                    isCompleted
                      ? "border-primary/40 bg-primary text-white"
                      : isActive
                        ? "border-primary/40 bg-primary/20 text-white"
                        : "border-white/10 bg-slate-800/50 text-white/40"
                  } ${isClickable ? "cursor-pointer hover:ring-2 hover:ring-primary/40" : ""}`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-base font-roboto font-bold ${
                      isCompleted
                        ? "border-white/40 bg-white text-primary"
                        : isActive
                          ? "border-primary bg-primary/30 text-white"
                          : "border-white/20 bg-transparent text-white/40"
                    }`}
                  >
                    {isCompleted ? "✓" : item.step}
                  </div>
                  <div>
                    <p className="text-base lg:text-lg font-primary-bold leading-tight">
                      {item.title}
                    </p>
                    <p className="text-xs lg:text-sm text-white/50">{status}</p>
                  </div>
                </button>

                {/* Connector between steps */}
                {index < 2 && (
                  <>
                    <div className="mx-1 sm:mx-2 h-0.5 w-6 sm:w-10 bg-white/15 md:hidden" />
                    <div className="mx-2 hidden md:block text-xl text-white/30">
                      ›
                    </div>
                  </>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="mt-6 sm:mt-8 rounded-3xl border border-white/15 bg-accent2">
        {currentStep === 1 && (
          <div className="flex flex-col gap-5 border-b border-white/20 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg text-white">Size:</span>
              <div className="relative">
                <select
                  value={sizeFilter}
                  onChange={(e) => setSizeFilter(e.target.value)}
                  className="appearance-none rounded-xl border border-white/20 bg-white/10 pl-5 pr-10 py-2.5 text-md text-white outline-none focus:border-primary cursor-pointer"
                >
                  <option value="all" className="text-black">
                    All Sizes
                  </option>
                  <option value="small" className="text-black">
                    Small
                  </option>
                  <option value="medium" className="text-black">
                    Medium
                  </option>
                  <option value="large" className="text-black">
                    Large
                  </option>
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/60">
                  <FaChevronDown />
                </span>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 ? (
          <div className="grid gap-5 sm:gap-7 p-4 sm:p-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {unitTypes
              .filter(
                (type) =>
                  sizeFilter === "all" ||
                  type.type_name.toLowerCase() === sizeFilter,
              )
              .map((type) => {
                const image = getImageForUnitType(type?.type_name);
                return (
                  <div
                    key={type?.id}
                    className={`rounded-2xl border border-white/20 bg-accent2 p-6 ${type?.available_units.length === 0 ? "opacity-50" : "cursor-pointer hover:bg-white/10"}`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold font-primary-bold">
                        {type.type_name}
                      </h3>
                      <span className="rounded-full border border-white/30 px-2.5 py-1 text-sm text-white/70">
                        {type.type_name.trim().charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-2 text-md font-primary-bold text-white/80">
                      {parseInt(type?.sqft)} sqft • {type?.dimensions}
                    </p>

                    <div className="mt-5 flex items-center justify-center rounded-2xl border border-white/20 bg-white/5 p-7">
                      <img src={image} className="w-full" alt="" />
                    </div>

                    <div className="mt-4 flex items-center justify-between ">
                      <span className="text-white/60 text-md">From</span>
                      <span className="font-primary-bold text-lg">
                        $ {type?.price}
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="text-sm text-white/70">Fits</p>
                      <ul className="mt-2 space-y-1.5">
                        {(
                          fitsItems[type.type_name?.toLowerCase()] ||
                          fitsItems.small
                        ).map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2 text-sm text-white/60"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      className={`mt-6 w-full rounded-xl border border-white/20 py-2.5 text-base text-white/90 cursor-pointer ${
                        type?.available_units.length === 0
                          ? "bg-white/10 opacity-50 cursor-not-allowed"
                          : selectedUnitType?.id === type?.id
                            ? "bg-primary"
                            : "bg-white/10 hover:bg-primary"
                      }`}
                      onClick={() =>
                        type?.available_units.length > 0 &&
                        handleSelectUnit(type)
                      }
                      disabled={type?.available_units.length === 0}
                    >
                      {type?.available_units.length === 0
                        ? "All Booked"
                        : "Select Unit"}
                    </button>

                    {type?.available_units.length === 0 ? (
                      <p className="mt-2 text-center text-sm text-red-400/80 font-primary-bold">
                        No units available at the moment
                      </p>
                    ) : type?.available_units.length <= 3 ? (
                      <p className="mt-2 text-center text-sm text-amber-400/90 font-primary-bold">
                        {type.available_units.length === 1
                          ? "1 unit left"
                          : `${type.available_units.length} units left`}
                      </p>
                    ) : null}
                  </div>
                );
              })}
          </div>
        ) : currentStep === 2 ? (
          <div className="p-4 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
              <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                <h2 className="text-2xl font-primary-bold">Booking Details</h2>
                <p className="text-white/60">
                  Move-in date and reservation duration.
                </p>

                <div className="mt-6">
                  <p className="text-xl font-primary-bold">Selected Unit</p>
                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-white/20 bg-white/5 px-4 py-4">
                    <span className="text-white/80">
                      {selectedUnitType.type_name} •{" "}
                      {parseInt(selectedUnitType?.sqft)} sqft
                    </span>
                    <button
                      className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm"
                      onClick={() => {
                        setCurrentStep(1);
                        setSelectedUnitType(null);
                        setErrors({});
                      }}
                    >
                      Change
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="relative rounded-2xl border border-white/20 bg-white/5 p-4">
                    <p className="text-sm text-white/70">Move-in Date</p>
                    <button
                      type="button"
                      onClick={() => setIsCalendarOpen((prev) => !prev)}
                      className="mt-3 flex h-11 w-full items-center justify-between rounded-xl border border-white/20 bg-white/10 px-3 text-sm text-white outline-none ring-1 ring-transparent focus:border-primary focus:ring-primary/40"
                    >
                      <span>
                        {moveInDate ? moveInDate : "Select a move-in date"}
                      </span>
                      <span className="text-white/60">▾</span>
                    </button>
                    <p className="mt-1.5 text-xs text-white/40">
                      You can select a date within the next 10 days.
                    </p>
                    {isCalendarOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
                          onClick={() => setIsCalendarOpen(false)}
                        />
                        <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 rounded-2xl border border-white/20 bg-slate-900/95 p-3 shadow-2xl md:absolute md:inset-x-auto md:top-full md:left-0 md:translate-y-0 md:mt-3 md:w-full md:p-3 overflow-hidden">
                          <style>{`
                            .rdp-calendar { width: 100%; }
                            .rdp-calendar table { width: 100%; table-layout: fixed; border-collapse: collapse; }
                            .rdp-calendar th, .rdp-calendar td { padding: 2px; text-align: center; }
                            .rdp-calendar button { width: 100%; aspect-ratio: 1; }
                          `}</style>
                          <DayPicker
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleSelectDate}
                            disabled={{ before: today, after: maxDate }}
                            className="text-white rdp-calendar"
                            classNames={{
                              months: "flex flex-col gap-3",
                              month: "space-y-3",
                              caption: "flex items-center justify-between px-1",
                              caption_label:
                                "text-base sm:text-lg font-primary-bold",
                              nav: "flex items-center gap-2",
                              nav_button:
                                "h-7 w-7 rounded-lg border border-white/20 text-white/70 hover:bg-white/10 flex items-center justify-center",
                              head_cell:
                                "text-[10px] sm:text-[11px] uppercase tracking-wide text-white/60 font-normal",
                              cell: "text-center",
                              day: "rounded-lg text-xs sm:text-sm text-white/80 hover:bg-primary/30",
                              day_selected: "bg-primary text-white",
                              day_disabled: "text-white/30",
                              day_today:
                                "border border-primary/70 text-primary",
                            }}
                          />
                        </div>
                      </>
                    )}
                    {errors.moveInDate && (
                      <p className="mt-2 text-xs text-red-300">
                        {errors.moveInDate}
                      </p>
                    )}
                  </div>
                  <div className="rounded-2xl border border-white/20 bg-white/5 p-4">
                    <p className="text-sm text-white/70">Duration</p>
                    <select
                      value={duration}
                      onChange={(event) => {
                        setDuration(event.target.value);
                        if (errors.duration) {
                          setErrors((prev) => ({ ...prev, duration: null }));
                        }
                      }}
                      className="mt-3 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-sm text-white focus:border-primary outline-none ring-1 ring-transparent focus:ring-primary/40"
                    >
                      <option value="" className="text-black">
                        Select duration
                      </option>
                      {durationOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                          className="text-black"
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {errors.duration && (
                      <p className="mt-2 text-xs text-red-300">
                        {errors.duration}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-white/20 bg-white/5 p-4">
                  <p className="text-sm text-white/70">Estimated End Date</p>
                  <div className="mt-3 flex h-11 items-center rounded-xl border border-white/20 bg-white/10 px-3 text-sm text-white/80">
                    {calculateEndDate() || "—"}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <button
                    className="rounded-xl border border-white/20 bg-white/10 px-6 py-2.5 text-sm cursor-pointer hover:bg-white/30"
                    onClick={() => {
                      setCurrentStep(1);
                      setSelectedUnitType(null);
                      setErrors({});
                    }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleChooseDate}
                    className="cursor-pointer rounded-xl bg-primary px-6 py-2.5 text-sm text-white hover:bg-primary/80"
                  >
                    Continue
                  </button>
                  {errors.unit && (
                    <p className="text-xs text-red-300 sm:self-center">
                      {errors.unit}
                    </p>
                  )}
                </div>
              </div>

              <div className="self-start rounded-2xl border border-white/20 bg-white/5 p-6">
                <h3 className="text-2xl font-primary-bold">
                  Reservation Details
                </h3>
                <p className="text-white/60">Review before you confirm.</p>

                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Unit</span>
                    <span>
                      {selectedUnitType.type_name} •{" "}
                      {parseInt(selectedUnitType.sqft)} sqft • (
                      {selectedUnitType.dimensions})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Dates</span>
                    <span>
                      {moveInDate || "20xx-xx-xx"} →{" "}
                      {calculateEndDate() || "20xx-xx-xx"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Duration</span>
                    <span>{duration ? `${duration} months` : "x months"}</span>
                  </div>
                  <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                    <span className="text-white/70">Monthly price</span>
                    <span>$ {selectedUnitType?.price}</span>
                  </div>
                  <div className="border-t border-white/10 pt-4 flex items-center justify-between text-xl font-primary-bold">
                    <span>Estimated Total</span>
                    <span>
                      $ {(selectedUnitType?.price * duration).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-white/20 bg-white/5 p-4 text-sm text-white/60">
                  Payments are shown as an estimate. Final charges may vary
                  based on promotions, taxes, and availability.
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div className="space-y-6">
                <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                  <h3 className="text-2xl sm:text-3xl font-primary-bold">
                    Add your address
                  </h3>
                  <p className="text-white/60 text-md">
                    We’ll use this for billing and pickup/delivery coordination.
                  </p>

                  <div className="mt-6 grid gap-4">
                    <div>
                      <label className="text-lg text-white/70">
                        Address Line 1*
                      </label>
                      <input
                        type="text"
                        value={addressForm.addressLine1}
                        onChange={(event) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            addressLine1: event.target.value,
                          }))
                        }
                        placeholder="e.g.,Blk 210 Bukit Batok St"
                        className="mt-2 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-md text-white outline-none focus:border-primary"
                      />
                      {errors.addressLine1 && (
                        <p className="mt-1 text-xs text-red-300">
                          {errors.addressLine1}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-md text-white/70">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        value={addressForm.addressLine2}
                        onChange={(event) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            addressLine2: event.target.value,
                          }))
                        }
                        placeholder="e.g., #12-345"
                        className="mt-2 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-md text-white outline-none focus:border-primary"
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="text-md text-white/70">Region</label>
                        <select
                          value={addressForm.region}
                          onChange={(event) =>
                            setAddressForm((prev) => ({
                              ...prev,
                              region: event.target.value,
                            }))
                          }
                          className="mt-2 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-md text-white outline-none focus:border-primary"
                        >
                          <option value="" className="text-black">
                            Select your region
                          </option>
                          <option value="Central Region" className="text-black">
                            Central
                          </option>
                          <option value="North Region" className="text-black">
                            North
                          </option>
                          <option value="South Region" className="text-black">
                            South
                          </option>
                          <option value="East Region" className="text-black">
                            East
                          </option>
                          <option value="West Region" className="text-black">
                            West
                          </option>
                        </select>
                        {errors.region && (
                          <p className="mt-1 text-xs text-red-300">
                            {errors.region}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="text-md text-white/70">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={addressForm.postalCode}
                          onChange={(event) =>
                            setAddressForm((prev) => ({
                              ...prev,
                              postalCode: event.target.value,
                            }))
                          }
                          placeholder="e.g., 123456"
                          className="mt-2 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-md text-white outline-none focus:border-primary"
                        />
                        {errors.postalCode && (
                          <p className="mt-1 text-xs text-red-300">
                            {errors.postalCode}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                  <h3 className="text-2xl sm:text-3xl font-primary-bold">
                    Payment Method
                  </h3>
                  <p className="text-white/60 text-md">
                    Choose how you’d like to complete your reservation.
                  </p>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("pay-at-office")}
                      className={`rounded-2xl border px-4 py-4 text-left transition-all ${
                        paymentMethod === "pay-at-office"
                          ? "border-primary bg-primary/20"
                          : "border-white/20 bg-white/10"
                      }`}
                    >
                      <p className="text-lg font-primary-bold">Pay at Office</p>
                      <p className="text-md text-white/60 mt-1">
                        Pay at our office within 5 days.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("banking")}
                      className={`rounded-2xl border px-4 py-4 text-left transition-all ${
                        paymentMethod === "banking"
                          ? "border-primary bg-primary/20"
                          : "border-white/20 bg-white/10"
                      }`}
                    >
                      <p className="text-lg font-primary-bold">Bank Transfer</p>
                      <p className="text-md text-white/60 mt-1">
                        Pay via online or mobile banking.
                      </p>
                    </button>
                  </div>
                </div>

                {paymentMethod === "pay-at-office" && (
                  <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                    <h3 className="text-xl sm:text-2xl font-primary-bold">
                      Offline Payment Details
                    </h3>
                    <p className="text-white/60 text-md">
                      Please pay in-person to keep your reservation active.
                    </p>

                    <div className="mt-4 text-sm text-white/70 space-y-2">
                      <div>
                        <p className="font-primary-bold text-lg text-white">
                          BoxWise Self-Storage (Main Office)
                        </p>
                        <p>Bukit Batok Street 10</p>
                        <p>#11-01, Singapore 621212</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                        <p className="text-md font-bold text-white/60">
                          Opening hours
                        </p>
                        <div className="mt-2 flex items-center justify-between text-sm">
                          <span>Mon — Fri</span>
                          <span>10:00 AM — 7:00 PM</span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-sm">
                          <span>Sat</span>
                          <span>10:00 AM — 5:00 PM</span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-sm">
                          <span>Sun & PH</span>
                          <span>Closed</span>
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-red-700/10 p-3 text-sm text-white">
                        Reminder: Please complete payment within 5 days.
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "banking" && (
                  <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl sm:text-2xl font-primary-bold">
                        Bank Transfer Details
                      </h3>
                      <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary">
                        Transfer
                      </span>
                    </div>
                    <p className="text-white/60 text-md mt-2">
                      Use the details below to complete your transfer.
                    </p>

                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-white/80">
                      <div className="flex items-center justify-between">
                        <span className="text-white/50">Bank Name</span>
                        <span className="font-primary-bold">DBS Bank</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-white/50">Account Name</span>
                        <span className="font-primary-bold">
                          BoxWise Bank Account
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-white/50">Account Number</span>
                        <span className="font-primary-bold">012-345-6789</span>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-white/80">
                      Transfer the total amount within 5 days and provide the
                      proof of payment via customer dashboard.
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <button
                    className="rounded-xl border border-white/20 bg-white/10 px-6 py-2.5 text-sm hover:bg-white/20"
                    onClick={() => setCurrentStep(2)}
                  >
                    Back
                  </button>
                  <button
                    className="rounded-xl bg-primary px-6 py-2.5 text-md text-white hover:bg-primary/80 cursor-pointer"
                    onClick={(e) => handleBooking(e)}
                  >
                    {isMakingBooking ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Processing...</span>
                      </div>
                    ) : (
                      <span>Confirm & Book</span>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                  <h3 className="text-2xl sm:text-3xl font-primary-bold">
                    Reservation Details
                  </h3>
                  <p className="text-white/60 text-md">
                    Dates, duration, and charges.
                  </p>

                  <div className="mt-5 space-y-3 text-md">
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Move-in</span>
                      <span>{moveInDate || "20xx-xx-xx"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Move-out</span>
                      <span>{calculateEndDate() || "20xx-xx-xx"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Unit</span>
                      <span>
                        {selectedUnitType.type_name} •{" "}
                        {parseInt(selectedUnitType.sqft)} sqft
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Duration</span>
                      <span>
                        {duration ? `${duration} months` : "x months"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-md">
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">Monthly price</span>
                      <span>$ {receipt?.breakdown?.monthly_charge}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">Storage Subtotal</span>
                      <span>$ {receipt?.subtotal}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">Administration Fee</span>
                      <span>$ {receipt?.adminFee}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">
                        GST ({receipt?.gst_rate})
                      </span>
                      <span>$ {receipt?.gst}</span>
                    </div>
                    <div className="border-t border-white/10 pt-4 flex items-center justify-between text-2xl font-primary-bold">
                      <span>Total</span>
                      <span>$ {receipt?.total}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/5 p-4 sm:p-6">
                  <h3 className="text-2xl sm:text-3xl font-primary-bold">
                    Personal Information
                  </h3>
                  <p className="text-white/60 text-md">
                    Contact details for receipts and updates.
                  </p>

                  <div className="mt-5 space-y-3 text-md">
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Name</span>
                      <span>{userData?.full_name || "Username"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Email</span>
                      <span>
                        {userData?.email || authForm.email || "user@email.com"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">Phone</span>
                      <span>
                        {userData?.phone || authForm.phone || "xxxxxx"}
                      </span>
                    </div>
                  </div>

                  {isAddressComplete() && (
                    <div className="mt-4 rounded-xl border border-white/20 bg-white/10 p-3 text-sm text-white/60">
                      Address: {formatAddress()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      {!userData && isAuthModalOpen ? (
        <LoginModal
          isOpen={isAuthModalOpen}
          mode={authMode}
          form={authForm}
          errors={authErrors}
          onClose={() => setIsAuthModalOpen(false)}
          onSubmit={handleAuthSubmit}
          onChange={handleAuthChange}
          onToggleMode={handleToggleAuthMode}
        />
      ) : null}
    </div>
  );
};

export default Booking;
