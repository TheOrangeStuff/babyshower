type P = { size?: number };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const GiftIcon = ({ size = 26 }: P) => (
  <svg {...base(size)}><rect x="3.5" y="9" width="17" height="11.5" rx="1.5" /><path d="M2.5 9h19v-3h-19z" /><path d="M12 6v14.5" /><path d="M12 6c-1.5-3-5-3.5-5.5-1.5S9 6 12 6zM12 6c1.5-3 5-3.5 5.5-1.5S15 6 12 6z" /></svg>
);
export const HeartHandsIcon = ({ size = 26 }: P) => (
  <svg {...base(size)}><path d="M12 10.5c-1.2-2.4-5-2-5 .8 0 2 2.6 3.6 5 5.7 2.4-2.1 5-3.7 5-5.7 0-2.8-3.8-3.2-5-.8z" /><path d="M2.5 14l3.2 3.6c.9 1 2.1 1.6 3.4 1.6H12" /><path d="M21.5 14l-3.2 3.6c-.9 1-2.1 1.6-3.4 1.6H12" /></svg>
);
export const CalendarIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const ClockIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const PinIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
);
export const LockIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
);
export const ArrowIcon = ({ size = 18 }: P) => (
  <svg {...base(size)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const BackIcon = ({ size = 18 }: P) => (
  <svg {...base(size)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
