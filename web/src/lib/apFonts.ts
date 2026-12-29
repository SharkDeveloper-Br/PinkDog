import { Bricolage_Grotesque, Nanum_Pen_Script } from "next/font/google";

// Fontes do mundo "Caderno de Agenda" (produto): grotesca firme no lado sistema, caneta só no lado papel.
export const apSys = Bricolage_Grotesque({ subsets: ["latin"], variable: "--ap-font-sys", display: "swap" });
export const apPen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], variable: "--ap-font-pen", display: "swap" });
export const apFontVars = `${apSys.variable} ${apPen.variable}`;
