import React, { useEffect } from "react";
import ChristmasSnowfall from "./ChristmasSnowfall";
import "./christmas.css";

/**
 * Global Christmas Backdrop Experience
 * Mounts /bg_sgc.png as a fixed, blended background with subtle distant snowfall
 * for all global pages and sections (homepage hero and footer keep their own images).
 */
export default function ChristmasExperience() {
  useEffect(() => {
    document.body.classList.add("christmas-global-bg");
    return () => {
      document.body.classList.remove("christmas-global-bg");
    };
  }, []);

  return (
    <div className="christmas-page-bg" aria-hidden="true">
      <ChristmasSnowfall layer="back" scope="absolute" zIndex={2} intensity={0.65} />
    </div>
  );
}
