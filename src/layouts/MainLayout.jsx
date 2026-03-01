import { Outlet } from "react-router-dom";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
const MainLayout = () => {
  return (
    <div className="relative min-h-screen flex flex-col gap-5 py-4 px-4 sm:px-6 md:px-10 lg:px-30 pb-10">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-130 w-130 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-55 -right-30 h-130 w-130 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute  h-130 w-130 -bottom-55 -left-30 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_50%)]" />
      </div>
      <Nav />
      <main className="relative flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
