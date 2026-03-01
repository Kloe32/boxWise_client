import React from "react";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";

const Contact = () => {
  return (
    <div className="w-full px-4 pb-14 pt-10 text-white">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="rounded-3xl border border-white/10 bg-accent2 px-6 py-10 md:px-10">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">
            Contact
          </p>
          <h1 className="mt-2 text-3xl font-primary-bold md:text-4xl">
            We’re here to help
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Reach us for booking questions, payments, and move-in support. Our
            team is ready to assist with storage advice and account updates.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-white/10 bg-accent2 p-6 md:p-8">
            <h2 className="text-2xl font-primary-bold">Office Information</h2>
            <p className="mt-2 text-white/60">
              Visit or contact our main office for payments, key collection, and
              unit access support.
            </p>

            <div className="mt-6 grid gap-4">
              <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <FiMapPin size={20} className="mt-1 text-primary" />
                <div>
                  <p className="text-sm uppercase tracking-wider text-white/50">
                    Address
                  </p>
                  <p className="mt-1 text-white">
                    BoxWise Self-Storage (Main Office)
                  </p>
                  <p className="text-white/70">Bukit Batok Street 10</p>
                  <p className="text-white/70">#11-01, Singapore 621212</p>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <FiPhone size={20} className="mt-1 text-primary" />
                <div>
                  <p className="text-sm uppercase tracking-wider text-white/50">
                    Phone
                  </p>
                  <p className="mt-1 text-white">+65 6123 4567</p>
                  <p className="text-white/60 text-sm">
                    Monday to Saturday, 10:00 AM — 7:00 PM
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <FiMail size={20} className="mt-1 text-primary" />
                <div>
                  <p className="text-sm uppercase tracking-wider text-white/50">
                    Email
                  </p>
                  <p className="mt-1 text-white">support@boxwise.com</p>
                  <p className="text-white/60 text-sm">
                    Payments: payments@boxwise.com
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-accent2 p-6 md:p-8">
              <div className="flex items-center gap-3">
                <FiClock className="text-primary" />
                <h3 className="text-xl font-primary-bold">Opening Hours</h3>
              </div>
              <div className="mt-4 space-y-3 text-white/70">
                <div className="flex items-center justify-between">
                  <span>Monday — Friday</span>
                  <span>10:00 AM — 7:00 PM</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Saturday</span>
                  <span>10:00 AM — 5:00 PM</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sunday & Public Holidays</span>
                  <span>Closed</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-accent2 p-6 md:p-8">
              <h3 className="text-xl font-primary-bold">Helpful Notes</h3>
              <ul className="mt-4 space-y-3 text-white/70 text-sm">
                <li>
                  Key collection is available after payment verification or on
                  your scheduled move-in date.
                </li>
                <li>Bring a valid ID for in-office payments and key pickup.</li>
                <li>
                  For bank transfers, email payment proof to
                  payments@boxwise.com.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
