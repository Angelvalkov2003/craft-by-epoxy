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
