import React, { useMemo } from "react";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-SG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const PaymentDetailsOverlay = ({ isOpen, booking, onClose }) => {
  const status = booking?.status?.toLowerCase?.() || "pending";
  const paymentMethod =
    booking?.payments?.[0]?.payment_method || "pay-at-office";
  const upcomingPayments = booking?.payments || [];

  const totalOutstanding = upcomingPayments.reduce(
    (sum, payment) => sum + Number(payment?.amount || 0),
    0,
  );
  const supportEmail = "payments@boxwise.com";

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-lg uppercase tracking-[0.2em] text-white/50">
              Payment details
            </p>
            <h3 className="mt-1 text-2xl font-primary-bold">
              {booking.unit?.unit_number || "Reserved unit"}{" "}
              {booking.unit?.type?.type_name
                ? `- ${booking.unit.type.type_name}`
                : ""}
            </h3>
            <p className="mt-2 text-md text-white/60">
              Booking ID: {booking.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-md text-white/70 hover:text-white"
          >
            ✕
          </button>
        </div>

        {status === "pending" ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-lg text-white/60">Initial payment due</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-2xl font-primary-bold">
                  ${upcomingPayments[0]?.amount || "—"}
                </p>
                <span className="text-md text-white/60">
                  Due by {formatDate(upcomingPayments[0]?.due_date)}
                </span>
              </div>
            </div>

            {paymentMethod === "pay-at-office" ? (
              <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-lg text-white/80">
                <p className="text-2xl font-primary-bold">Pay at office</p>
                <p className="mt-2 text-lg text-white/70">
                  Visit our main office within 5 days to complete payment and
                  collect your keys.
                </p>
                <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
                  <p className="font-primary-bold text-white">
                    BoxWise Self-Storage (Main Office)
                  </p>
                  <p>Bukit Batok Street 10</p>
                  <p>#11-01, Singapore 621212</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-lg text-white/80">
                <p className="text-2xl font-primary-bold">Bank transfer</p>

                <div className="mt-3 space-y-2 rounded-lg border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50">Bank Name</span>
                    <span className="font-primary-bold">DBS Bank</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50">Account Name</span>
                    <span className="font-primary-bold">
                      BoxWise Bank Account
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50">Account Number</span>
                    <span className="font-primary-bold">012-345-6789</span>
                  </div>
                </div>
                <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-white/70">
                  Send payment proof to{" "}
                  <span className="font-primary-bold">{supportEmail}</span> and
                  keys can be collected at the office after payment starting
                  from {formatDate(booking?.start_date)}.
                </div>
                <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3 text-white/70">
                  <p className="font-primary-bold text-white">
                    Key collection address
                  </p>
                  <p>BoxWise Self-Storage (Main Office)</p>
                  <p>Bukit Batok Street 10</p>
                  <p>#11-01, Singapore 621212</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-md uppercase text-white/50">Months left</p>
                <p className="mt-2 text-2xl font-primary-bold">
                  {upcomingPayments.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-md uppercase text-white/50">Payments left</p>
                <p className="mt-2 text-2xl font-primary-bold">
                  {upcomingPayments.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-md uppercase text-white/50">Outstanding</p>
                <p className="mt-2 text-2xl font-primary-bold">
                  ${totalOutstanding.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xl font-bold text-white">Upcoming payments</p>
              <div className="mt-3 space-y-3">
                {upcomingPayments.length === 0 ? (
                  <p className="text-md text-white/50">
                    No outstanding payments found.
                  </p>
                ) : (
                  upcomingPayments.slice(0, 3).map((payment, i) => (
                    <div
                      key={payment?.id || payment?.due_date}
                      className={`flex items-center justify-between rounded-lg border  px-3 py-2 text-md   ${i === 0 ? "bg-white/20 border-primary/70 text-white" : "border-white/10 bg-white/10  text-white/70"}`}
                    >
                      <span>{formatDate(payment?.due_date)}</span>
                      <span className="font-primary-bold">
                        ${Number(payment?.amount || 0).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-md text-white/70">
              Next payment due {formatDate(upcomingPayments[0]?.due_date)} for $
              {Number(upcomingPayments[0]?.amount || 0).toFixed(2)}.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentDetailsOverlay;
