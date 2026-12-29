import React from "react";

interface PageBackgroundProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wrapper opcional que aplica o fundo texturizado (halftone pattern)
 * conforme o design system brutalista do Pink Dog.
 *
 * Use em páginas que precisam do fundo específico de papel texturizado.
 */
export default function PageBackground({ children, className = "" }: PageBackgroundProps) {
  return (
    <div
      className={`min-h-screen ${className}`}
      style={{
        backgroundColor: "#F1ECDE",
        backgroundImage:
          "radial-gradient(rgba(24, 24, 24, 0.045) 1px, transparent 0), linear-gradient(to right, rgba(24, 24, 24, 0.015) 1px, transparent 1px)",
        backgroundSize: "14px 14px, 42px 42px",
      }}
    >
      {children}
    </div>
  );
}
