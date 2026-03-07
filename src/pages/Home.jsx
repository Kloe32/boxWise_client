import React, { useEffect } from "react";
import hero from "/hero.png";
import Footer from "../components/Footer";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaArrowRight,
  FaWarehouse,
  FaRegCalendarCheck,
  FaCheckDouble,
} from "react-icons/fa";

const detailArray = [
  {
    step: "1",
    title: "Pick a unit type",
    icon: <FaWarehouse size={60} />,
    desc: "Small, medium, or large — see size guidance and availability.",
  },
  {
    step: "2",
    title: "Choose Date",
    icon: <FaRegCalendarCheck size={60} />,
    desc: "Select your move-in date and reservation duration.",
  },
  {
    step: "3",
    title: "Confirm & book",
    icon: <FaCheckDouble size={60} />,
    desc: "Review details, lock in your unit, and get a receipt.",
  },
];

const faqArray = [
  {
    question: "Can I change my move-in date?",
    answer: "Yes. Your move-in date can be updated depending on availability.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept card payments, bank transfers and pay at office. You can choose the method that works best for you during the booking process.",
  },
  {
    question: "Is there a minimum rental period?",
    answer:
      "Yes. The minimum rental period is three month. You can extend your rental on a month-to-month basis after the initial period.",
  },
];
const Home = () => {
  const navigate = useNavigate();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  }, [hash]);

  return (
    <div className="min-h-screen font-primary text-white">
      <section className="flex justify-center w-full flex-col gap-10 sm:gap-15 p-3 sm:p-5">
        <div className="flex mt-8 sm:mt-15 justify-between gap-8 lg:gap-20 text-white">
          <div className="flex flex-col gap-5 justify-center text-center lg:text-left lg:pr-20">
            <p className="text-3xl sm:text-5xl font-primary-bold md:text-6xl lg:text-7xl">
              Reserve storage in minutes —
            </p>
            <p className="text-3xl sm:text-5xl font-primary-bold md:text-5xl lg:text-6xl bg-linear-to-r from-primary via-secondary to-white bg-clip-text text-transparent">
              fast, secure and simple.
            </p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <button
                className="flex items-center justify-center gap-3 rounded-xl bg-primary px-8 sm:px-10 py-3 sm:py-4 text-base sm:text-lg font-primary-bold text-white md:text-2xl cursor-pointer hover:bg-primary/80 transition-all"
                onClick={() => navigate("/find-unit")}
              >
                Book Now
                <FaArrowRight className="mt-1" size={18} />
              </button>
            </div>
          </div>
          <div className="hidden lg:block">
            <img src={hero} className="w-120 xl:w-180" alt="Hero" />
          </div>
        </div>

        <div
          id="how-it-works"
          className="mt-4 rounded-3xl border bg-accent2 border-white/20 p-5 sm:p-8 md:p-10"
        >
          <h3 className="mb-6 sm:mb-8 text-2xl font-primary-bold sm:text-4xl">
            How it works
          </h3>
          <div className="grid gap-6 sm:gap-8 sm:grid-cols-2 md:grid-cols-3">
            {detailArray.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl flex gap-5 flex-col items-center border border-white/20 p-8 text-center"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center font-bold rounded-full border border-white text-2xl text-white font-roboto">
                  {item.step}
                </div>
                <div className="rounded-full p-7 bg-primary/50">
                  {item.icon}
                </div>
                <h4 className="mt-2 text-2xl font-primary-bold">
                  {item.title}
                </h4>
                <p className="mt-2 text-lg text-white/60">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="faq" className="mt-4">
          <h3 className="mb-8 text-2xl font-primary-bold sm:text-4xl">FAQ</h3>
          <div className="grid gap-6 md:grid-cols-2">
            {faqArray.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border bg-accent2 border-white/20 p-6"
              >
                <p className="text-2xl font-primary-bold">{item.question}</p>
                <p className="mt-3 text-lg text-white/60">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
