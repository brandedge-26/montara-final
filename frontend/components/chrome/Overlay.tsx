"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { Icon } from "../Icons";
import { SearchPanel } from "./panels/SearchPanel";
import { BagPanel } from "./panels/BagPanel";
import { LocalePanel } from "./panels/LocalePanel";
import { MenuPanel } from "./panels/MenuPanel";

export function Overlay() {
  const { overlayMode, openOverlay, closeOverlay } = useApp();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (overlayMode && !dialog.open) dialog.showModal();
    if (!overlayMode && dialog.open) dialog.close();
  }, [overlayMode]);

  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openOverlay("search");
      }
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, [openOverlay]);

  const wide = overlayMode === "search";

  return (
    <dialog
      id="overlay"
      ref={ref}
      className={`overlay ${wide ? "wide" : ""}`}
      onClose={closeOverlay}
      onClick={(e) => {
        if (e.target !== ref.current) return;
        const r = ref.current!.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right) closeOverlay();
      }}
    >
      <header className="overlay-header">
        <Link href="/" className="wordmark" onClick={closeOverlay}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="MONTARA" style={{ height: 40, width: "auto", display: "block" }} />
        </Link>
        <button type="button" className="icon-button" aria-label="Close panel" onClick={closeOverlay}>
          <Icon id="close" />
        </button>
      </header>
      <div className="overlay-body">
        {overlayMode === "search" && <SearchPanel />}
        {overlayMode === "bag" && <BagPanel />}
        {overlayMode === "locale" && <LocalePanel />}
        {overlayMode === "menu" && <MenuPanel />}
      </div>
    </dialog>
  );
}
