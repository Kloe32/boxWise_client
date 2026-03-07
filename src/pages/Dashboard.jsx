import { useEffect, useMemo, useState } from "react";
import {
  FiCalendar,
  FiClock,
  FiCreditCard,
  FiPackage,
  FiUser,
  FiPhone,
  FiMail,
  FiMapPin,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { useUser } from "../contexts/UserContext";
import axiosInstance from "../config/axiosInstance";
import { NavLink, useNavigate } from "react-router-dom";
import ConfirmationOverlay from "../components/ConfirmationOverlay";
import PaymentDetailsOverlay from "../components/PaymentDetailsOverlay";

const Dashboard = () => {
  const { userData } = useUser();
  const [activeTab, setActiveTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isPaymentOverlayOpen, setIsPaymentOverlayOpen] = useState(false);
  const [selectedPaymentBooking, setSelectedPaymentBooking] = useState(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedRequestBooking, setSelectedRequestBooking] = useState(null);
  const [requestType, setRequestType] = useState("early-return");
  const [requestDate, setRequestDate] = useState("");
  const [requestDuration, setRequestDuration] = useState("");
  const [error, setError] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [infoTitle, setInfoTitle] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const formatDateISO = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const toISODate = (value) => {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return formatDateISO(parsed);
  };
  const getStartOfDay = (value) => {
    const date = new Date(value);
    date.setHours(0, 0, 0, 0);
    return date;
  };
  const getDaysUntil = (value) => {
    if (!value) return null;
    const endDate = new Date(value);
    if (Number.isNaN(endDate.getTime())) return null;
    const today = getStartOfDay(new Date());
    const end = getStartOfDay(endDate);
    const diffMs = end.getTime() - today.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  };
  const now = new Date();
  const requestMinDate = formatDateISO(now);
  const requestMax = new Date(now);
  requestMax.setDate(requestMax.getDate() + 10);
  const requestMaxDate = formatDateISO(requestMax);

  const navigate = useNavigate();
  const profile = useMemo(
    () => ({
      full_name: userData?.full_name || "John Doe",
      email: userData?.email || "john@example.com",
      phone: userData?.phone || "+1 (555) 123-4567",
      address: userData?.address || "Cape Town, SA",
    }),
    [userData],
  );
  useEffect(() => {
    if (!userData) return navigate("/login");
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get("/bookings/");
        setBookings(response.data.data);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      }
    };
    fetchData();
  }, []);

  const statusStyles = {
    confirmed: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
    pending: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  };

  const statusIcon = {
    confirmed: <FiCheckCircle className="text-emerald-300" />,
    pending: <FiAlertCircle className="text-amber-300" />,
  };

  const normalizeStatus = (status) => {
    const value = status?.toLowerCase?.() || "";
    if (value === "active" || value === "renewed") return "confirmed";
    return value || "pending";
  };

  const getHoldRemainingText = (dueDate) => {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    if (Number.isNaN(due.getTime())) return null;
    const today = new Date();
    const diffMs = due.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (days <= 0) return "due today";
    return `${days} day${days === 1 ? "" : "s"} left`;
  };

  const openCancelOverlay = (bookingId) => {
    setSelectedBookingId(bookingId);
    setIsOverlayOpen(true);
  };

  const closeCancelOverlay = () => {
    setIsOverlayOpen(false);
    setSelectedBookingId(null);
  };

  const openPaymentOverlay = (booking) => {
    setSelectedPaymentBooking(booking);
    setIsPaymentOverlayOpen(true);
  };

  const closePaymentOverlay = () => {
    setIsPaymentOverlayOpen(false);
    setSelectedPaymentBooking(null);
  };
  const openInfoModal = (title, message) => {
    setInfoTitle(title);
    setInfoMessage(message);
    setIsInfoModalOpen(true);
  };

  const closeInfoModal = () => {
    setIsInfoModalOpen(false);
    setInfoTitle("");
    setInfoMessage("");
  };

  const handleCancelBooking = async (bookingId) => {
    if (!bookingId) return;
    setIsCancelling(true);
    try {
      const response = await axiosInstance.post(`bookings/cancel/${bookingId}`);
      if (response.data.success) {
        alert("Booking cancelled successfully.");
        setBookings((prev) =>
          prev.map((booking) =>
            booking.id === bookingId
              ? { ...booking, status: "CANCELLED" }
              : booking,
          ),
        );
      }
    } catch (err) {
      console.error("Error cancelling booking:", err);
    } finally {
      setIsCancelling(false);
      closeCancelOverlay();
    }
  };
  const openRequestModal = (type, booking) => {
    setRequestType(type);
    setSelectedRequestBooking(booking);
    setRequestDate("");
    setRequestDuration("");

    // Pre-check edge case: no valid early return date available
    if (type === "early-return") {
      const bookingEndDate = toISODate(booking?.end_date);
      const max = new Date();
      max.setDate(max.getDate() + 10);
      const maxDate = formatDateISO(max);
      const effectiveMax =
        bookingEndDate && bookingEndDate < maxDate ? bookingEndDate : maxDate;
      const minDate = formatDateISO(new Date());
      if (minDate > effectiveMax) {
        setError(
          "No valid early return date is available for this booking. Your booking end date may already be in the past.",
        );
      } else {
        setError("");
      }
    } else {
      setError("");
    }

    setIsRequestModalOpen(true);
  };

  const startRequestFlow = (type, booking) => {
    if (!booking) return;

    if (type === "early-return" && booking.return_date) {
      openInfoModal(
        "Early return already requested",
        "A return date is already set for this booking. You cannot submit another early return request.",
      );
      return;
    }

    if (type === "renewal" && booking.renewal_status === "REQUESTED") {
      openInfoModal(
        "Renewal already requested",
        "A renewal request is already in progress for this booking.",
      );
      return;
    }

    if (type === "renewal") {
      const daysUntilEnd = getDaysUntil(booking.end_date);
      if (daysUntilEnd === null) {
        openInfoModal(
          "Renewal unavailable",
          "This booking has no valid end date, so renewal cannot be requested right now.",
        );
        return;
      }
      if (daysUntilEnd < 10) {
        openInfoModal(
          "Renewal notice period",
          "Renewal requests must be made with at least 10 days notice before your booking end date.",
        );
        return;
      }
    }

    openRequestModal(type, booking);
  };

  const closeRequestModal = () => {
    setIsRequestModalOpen(false);
    setSelectedRequestBooking(null);
    setRequestDate("");
    setRequestDuration("");
    setError("");
  };

  const handleBookingRequest = async () => {
    if (!selectedRequestBooking?.id) return;
    const bookingEndDate = toISODate(selectedRequestBooking?.end_date);
    const effectiveMaxDate =
      bookingEndDate && bookingEndDate < requestMaxDate
        ? bookingEndDate
        : requestMaxDate;

    if (requestType === "early-return" && !requestDate) {
      setError("Please select a preferred move out date.");
      return;
    }
    if (requestType === "early-return" && requestMinDate > effectiveMaxDate) {
      setError(
        "No valid early return date is available for this booking. Your booking end date may already be in the past.",
      );
      return;
    }
    if (
      requestType === "early-return" &&
      (requestDate < requestMinDate || requestDate > effectiveMaxDate)
    ) {
      setError(
        "Please choose a date from today up to the earlier of 10 days or your booking end date.",
      );
      return;
    }
    if (requestType === "renewal" && !requestDuration) {
      setError("Please select a renewal duration.");
      return;
    }
    const bookingId = selectedRequestBooking.id;
    const payload =
      requestType === "renewal"
        ? { additional_duration: Number(requestDuration) }
        : { requested_date: requestDate };
    const endpoint =
      requestType === "renewal"
        ? `bookings/request-renewal/${bookingId}`
        : `bookings/request-early-return/${bookingId}`;

    setIsSubmittingRequest(true);
    try {
      await axiosInstance.post(endpoint, payload);
      alert(
        requestType === "renewal"
          ? "Renewal request submitted. We will contact you soon."
          : "Early move out request submitted. We will contact you soon.",
      );
      closeRequestModal();
    } catch (err) {
      console.error("Error submitting request:", err);
      alert(
        "There was an error submitting your request. Please try again later.",
      );
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const sortedBookings = useMemo(() => {
    const statusPriority = {
      pending: 1,
      confirmed: 2,
    };

    return [...bookings]
      .filter((b) => {
        const s = normalizeStatus(b.status);
        return s === "pending" || s === "confirmed";
      })
      .sort((first, second) => {
        const firstRank = statusPriority[normalizeStatus(first.status)] ?? 3;
        const secondRank = statusPriority[normalizeStatus(second.status)] ?? 3;
        return firstRank - secondRank;
      });
  }, [bookings]);

  return (
    <div className="flex-1 w-full font-primary text-white">
      <div className="max-w-6xl mx-auto px-2 sm:px-4 pb-10">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-primary-bold">
            Dashboard
          </h1>
          <p className="text-white/50 font-roboto mt-2 text-base">
            Manage your bookings and profile details in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[2.5fr_1fr] gap-6">
          <div className="space-y-6">
            <div className="flex items-center gap-2 bg-accent2 border border-white/6 rounded-2xl p-2 w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("bookings")}
                className={`px-4 cursor-pointer py-2 rounded-xl text-xl font-primary-bold transition-all ${
                  activeTab === "bookings"
                    ? "bg-primary/20 text-white border border-primary/30"
                    : "text-white/50 hover:text-white"
                }`}
              >
                Bookings
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`px-4 cursor-pointer py-2 rounded-xl text-xl font-primary-bold transition-all ${
                  activeTab === "profile"
                    ? "bg-primary/20 text-white border border-primary/30"
                    : "text-white/50 hover:text-white"
                }`}
              >
                Profile
              </button>
            </div>

            {activeTab === "bookings" && (
              <div className="space-y-4">
                {bookings.length === 0 ? (
                  <p className="text-white/50 text-center py-10">
                    No bookings found. Start by booking a unit!
                  </p>
                ) : (
                  sortedBookings.map((booking) => {
                    const statusKey = normalizeStatus(booking.status);
                    const holdText =
                      statusKey === "pending"
                        ? getHoldRemainingText(booking?.payments?.[0]?.due_date)
                        : null;
                    return (
                      <div
                        key={booking.id}
                        className="bg-accent2 border border-white/6 rounded-2xl p-4 sm:p-6 hover:border-primary/30 transition-all"
                      >
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <FiPackage className="text-primary" />
                              <h3 className="text-xl font-primary-bold">
                                {booking.unit?.unit_number} (
                                {parseInt(booking.unit?.type?.sqft)} sqft)
                              </h3>
                            </div>
                            <p className="text-white/50 text-sm font-roboto mt-1">
                              Booking ID: {booking.id}
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-roboto border ${
                              statusStyles[statusKey]
                            }`}
                          >
                            {statusIcon[statusKey]}
                            <span className="capitalize">
                              {statusKey}
                              {holdText ? ` • ${holdText}` : ""}
                            </span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-4 sm:mt-5">
                          <div className="flex items-center gap-2 text-sm text-white/70 font-roboto">
                            <FiCalendar className="text-white/50" />
                            <span>Start date: {booking.start_date || "—"}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-white/70 font-roboto">
                            <FiClock className="text-white/50" />
                            <span>End date: {booking.end_date || "—"}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-white/70 font-roboto">
                            <FiCreditCard className="text-white/50" />
                            <span>
                              Upcoming Payment: ${" "}
                              {booking.payments[0]?.amount || "—"}
                            </span>
                          </div>
                        </div>

                        {(statusKey === "pending" ||
                          statusKey === "confirmed") && (
                          <div className="mt-4 sm:mt-5 flex flex-wrap gap-2 sm:gap-3">
                            {statusKey === "pending" && (
                              <>
                                <button
                                  type="button"
                                  className="cursor-pointer font-bold px-3 sm:px-4 py-2 rounded-xl bg-white/4 border border-white/8 text-base sm:text-lg text-white/70 hover:text-white hover:border-primary/30 transition-all"
                                  onClick={() => openPaymentOverlay(booking)}
                                >
                                  View payment details
                                </button>
                                <button
                                  type="button"
                                  className="cursor-pointer font-bold px-3 sm:px-4 py-2 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-base sm:text-lg hover:bg-rose-500/25 transition-all"
                                  onClick={() => openCancelOverlay(booking.id)}
                                >
                                  Cancel booking
                                </button>
                              </>
                            )}
                            {statusKey === "confirmed" && (
                              <>
                                <button
                                  type="button"
                                  className="px-3 sm:px-4 py-2 rounded-xl bg-primary/20 text-white border border-primary/30 text-base sm:text-lg hover:bg-primary/30 cursor-pointer transition-all"
                                  onClick={() =>
                                    startRequestFlow("early-return", booking)
                                  }
                                >
                                  Request Early Move Out
                                </button>
                                <button
                                  type="button"
                                  className="px-3 sm:px-4 py-2 rounded-xl bg-amber-500/15 text-amber-200 border border-amber-500/30 text-base sm:text-lg hover:bg-amber-500/25 cursor-pointer transition-all"
                                  onClick={() =>
                                    startRequestFlow("renewal", booking)
                                  }
                                >
                                  Request Renewal
                                </button>
                                <button
                                  type="button"
                                  className="px-3 sm:px-4 py-2 rounded-xl bg-gray-600/50 border border-gray-600/50 text-base sm:text-lg text-white/80 hover:text-white hover:border-primary/30 hover:bg-gray-600/60 cursor-pointer transition-all"
                                  onClick={() => openPaymentOverlay(booking)}
                                >
                                  View Upcoming Payments
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "profile" && (
              <div className="bg-white/3 border border-white/6 rounded-2xl p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <FiUser className="text-primary" size={22} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-primary-bold">
                      {profile.full_name}
                    </h3>
                    <p className="text-white/50 text-sm font-roboto">
                      Account profile
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 bg-white/3 border border-white/6 rounded-xl p-4">
                    <FiMail className="text-white/50 mt-1" />
                    <div>
                      <p className="text-md text-white/50 mb-2 font-roboto uppercase tracking-wider">
                        Email
                      </p>
                      <p className="text-white text-sm font-roboto">
                        {profile.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-white/3 border border-white/6 rounded-xl p-4">
                    <FiPhone className="text-white/50 mt-1" />
                    <div>
                      <p className="text-md text-white/50 mb-2 font-roboto uppercase tracking-wider">
                        Phone
                      </p>
                      <p className="text-white text-sm font-roboto">
                        {profile.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-white/3 border border-white/6 rounded-xl p-4">
                    <FiMapPin size={20} className="text-white/50 mt-1" />
                    <div>
                      <p className="text-md text-white/50 mb-2 font-roboto uppercase tracking-wider">
                        Address
                      </p>
                      <p className="text-white text-sm font-roboto">
                        {profile.address}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="bg-white/3 border border-white/6 rounded-2xl p-4 sm:p-6">
              <h3 className="text-2xl font-primary-bold mb-4">Quick actions</h3>
              <div className="space-y-3">
                <NavLink
                  to={"/find-unit"}
                  type="button"
                  className="w-full cursor-pointer px-4 py-3 rounded-xl bg-primary/20 text-white border border-primary/30 text-lg hover:bg-primary/30 transition-all"
                >
                  Book a new unit
                </NavLink>
              </div>
            </div>
          </aside>
        </div>
      </div>
      <ConfirmationOverlay
        isOpen={isOverlayOpen}
        title="Cancel this booking?"
        description="This will release your reserved unit and stop any pending payments."
        confirmText={isCancelling ? "Cancelling..." : "Yes, cancel booking"}
        cancelText="Keep booking"
        onConfirm={() => handleCancelBooking(selectedBookingId)}
        onClose={closeCancelOverlay}
        isLoading={isCancelling}
      />
      <PaymentDetailsOverlay
        isOpen={isPaymentOverlayOpen}
        booking={selectedPaymentBooking}
        onClose={closePaymentOverlay}
      />
      {isInfoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-3xl font-primary-bold">{infoTitle}</h3>
                <p className="mt-2 text-lg text-white/70">{infoMessage}</p>
              </div>
              <button
                type="button"
                onClick={closeInfoModal}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-lg text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeInfoModal}
                className="rounded-xl bg-primary/25 px-4 py-2 text-lg text-white border border-primary/40 hover:bg-primary/35"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-3xl font-primary-bold">
                  {requestType === "renewal"
                    ? "Renewal request"
                    : "Early return request"}
                </h3>
                <p className="mt-2 text-lg text-white/60">
                  Booking ID: {selectedRequestBooking?.id}
                </p>
                <p className="text-md text-white/50 mt-1">
                  {requestType === "renewal"
                    ? "Select how many additional months you want to renew your booking for."
                    : "Select your preferred move out date. We will try our best to accommodate your request based on unit availability. Early move out requests can only be submitted within 10 days starting from today and before your current booking end date."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeRequestModal}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-lg text-white/70 hover:text-white"
                disabled={isSubmittingRequest}
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {requestType === "renewal" ? (
                <div>
                  <label className="mb-1 block text-md text-white/60">
                    Duration (months)
                  </label>
                  <select
                    value={requestDuration}
                    onChange={(event) => setRequestDuration(event.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-white outline-none focus:border-primary/40"
                  >
                    <option value="">Select duration</option>
                    <option value="1">1 month</option>
                    <option value="3">3 months</option>
                    <option value="6">6 months</option>
                    <option value="12">12 months</option>
                  </select>
                  <p className="text-red-500 text-sm">{error ? error : ""}</p>
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-md text-white/60">
                    Preferred date
                  </label>
                  {(() => {
                    const bookingEndDate = toISODate(
                      selectedRequestBooking?.end_date,
                    );
                    const effectiveMaxDate =
                      bookingEndDate && bookingEndDate < requestMaxDate
                        ? bookingEndDate
                        : requestMaxDate;
                    return (
                      <input
                        type="date"
                        value={requestDate}
                        min={requestMinDate}
                        max={effectiveMaxDate}
                        onChange={(event) => {
                          setRequestDate(event.target.value);
                          setError("");
                        }}
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white outline-none focus:border-primary/40"
                      />
                    );
                  })()}
                  <p className="text-red-500 text-sm">{error ? error : ""}</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeRequestModal}
                disabled={isSubmittingRequest}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-lg text-white/70 hover:text-white hover:border-primary/30"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBookingRequest}
                disabled={isSubmittingRequest}
                className="rounded-xl bg-primary/25 px-4 py-2 text-lg text-white border border-primary/40 hover:bg-primary/35 disabled:opacity-60"
              >
                {isSubmittingRequest ? "Submitting..." : "Submit request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
