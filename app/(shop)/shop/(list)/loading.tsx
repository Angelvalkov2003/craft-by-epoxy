export default function Loading() {
  return (
    <div className="wrap pt-12" role="status"><span className="sr-only">Зареждане</span>
      <div className="skeleton h-14 max-w-sm" /><div className="skeleton mt-8 h-28" />
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">{Array.from({ length: 6 }, (_, i) => <div key={i}><div className="skeleton aspect-[4/5]" /><div className="skeleton mt-4 h-5 w-2/3 rounded-md" /></div>)}</div>
    </div>
  );
}
