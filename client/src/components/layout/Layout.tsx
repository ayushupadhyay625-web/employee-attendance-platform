import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleOpenSidebar = () => {
    setSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f7f8fc]">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-[8%] top-[-80px] h-[260px] w-[260px] rounded-full bg-indigo-400/10 blur-[90px]" />

        <div className="absolute right-[4%] top-[10%] h-[300px] w-[300px] rounded-full bg-pink-400/10 blur-[100px]" />

        <div className="absolute bottom-[-80px] left-[40%] h-[280px] w-[280px] rounded-full bg-cyan-400/10 blur-[100px]" />
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
      />

      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            type="button"
            aria-label="Close sidebar"
            className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.2,
            }}
            onClick={handleCloseSidebar}
          />
        )}
      </AnimatePresence>

      <motion.div
        className="relative z-10 min-h-screen lg:ml-[270px]"
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          duration: 0.35,
          ease: "easeOut",
        }}
      >
        <div className="min-h-screen bg-[radial-gradient(circle_at_25%_0%,rgba(79,70,229,0.07),transparent_30%),radial-gradient(circle_at_90%_12%,rgba(236,72,153,0.06),transparent_28%)]">
          <div className="sticky top-0 z-30">
            <Navbar onMenuClick={handleOpenSidebar} />
          </div>

          <main className="relative px-4 pb-8 pt-5 sm:px-6 lg:px-8">
            <motion.div
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.4,
                ease: "easeOut",
              }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </motion.div>
    </div>
  );
};

export default Layout;