import React from "react";

const NotFound = () => {
  return (
    <div className="bg-slate-900 flex flex-col items-center justify-center min-h-screen px-6 text-center text-white">
      {/* Visual Element */}
      <div className="relative">
        <h1 className="text-[12rem] font-black leading-none opacity-10 select-none text-primary">
          404
        </h1>
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-2xl font-light tracking-widest uppercase">
            Lost in Space
          </p>
        </div>
      </div>

      {/* Messaging */}
      <div className="max-w-md mt-8">
        <h2 className="text-4xl font-bold mb-4">Oops! Page not found.</h2>
        <p className="text-gray-400 mb-8">
          The page you are looking for might have been removed, had its name
          changed, or is temporarily unavailable.
        </p>

        {/* Action Button */}
        <a
          href="/"
          className="inline-block px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 bg-primary text-white shadow-lg hover:bg-primary/90"
        >
          Back to Home Page
        </a>
      </div>
    </div>
  );
};

export default NotFound;
