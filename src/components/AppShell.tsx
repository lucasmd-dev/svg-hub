"use client";
import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SearchModal from "@/components/search/SearchModal";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setModalOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex min-h-full flex-col">
      <Navbar onSearchOpen={() => setModalOpen(true)} />
      <main className="flex-1">{children}</main>
      <Footer />
      <SearchModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
