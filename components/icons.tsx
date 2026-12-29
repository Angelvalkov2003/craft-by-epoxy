const S = ({ children, size = 22 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const BagIcon = () => <S><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></S>;
export const MenuIcon = () => <S><path d="M4 8h16M4 16h16" /></S>;
export const CloseIcon = () => <S><path d="m6 6 12 12M18 6 6 18" /></S>;
export const ArrowIcon = () => <S size={20}><path d="M5 12h14m-6-6 6 6-6 6" /></S>;
export const SearchIcon = () => <S size={20}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></S>;
export const InstagramIcon = () => <S><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.6" /><path d="M16.6 7.4h.01" /></S>;

export const DROP = "M50 4C61 31 87 52 87 79a37 37 0 1 1-74 0C13 52 39 31 50 4Z";
export function Intro() {
  return (
    <div className="intro-stage" aria-hidden="true">
      <div className="intro-bg" />
      <svg className="intro-drop" viewBox="0 0 100 120">
        <defs>
          <clipPath id="intro-clip"><path d={DROP} /></clipPath>
          <linearGradient id="intro-resin" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1da3f7" /><stop offset=".5" stopColor="#0873db" /><stop offset="1" stopColor="#0651a5" /></linearGradient>
          <linearGradient id="intro-chrome" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset=".35" stopColor="#5b6873" /><stop offset=".6" stopColor="#d8e8ee" /><stop offset="1" stopColor="#3e4852" /></linearGradient>
        </defs>
        <g clipPath="url(#intro-clip)">
          <rect width="100" height="120" fill="#050a10" />
          <g className="intro-level">
            <path className="intro-wave" opacity=".45" d="M0 4q25-10 50 0t50 0 50 0 50 0v140H0Z" fill="#9fc1d3" />
            <path className="intro-wave" d="M0 10q25 10 50 0t50 0 50 0 50 0v140H0Z" fill="url(#intro-resin)" />
          </g>
          <path className="intro-rim" d="M30 66c3-11 9-18 14-25" stroke="#fff" strokeOpacity=".6" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </g>
        <path className="intro-rim" d={DROP} fill="none" stroke="url(#intro-chrome)" strokeWidth="2" />
      </svg>
    </div>
  );
}
