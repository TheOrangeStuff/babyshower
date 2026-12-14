import { Cormorant_Garamond, Great_Vibes, Montserrat } from "next/font/google";

export const scriptFont = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
export const serifFont = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
export const sansFont = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
