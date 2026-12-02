export default function Loading() {
  return (
    <div className="shell py-16">
      <div className="skeleton h-3 w-32" />
      <div className="skeleton mt-6 h-14 w-2/3 max-w-xl" />
      <div className="skeleton mt-3 h-4 w-1/3 max-w-sm" />
      <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[4/5] w-full" />
            <div className="skeleton mt-3 h-3.5 w-3/4" />
            <div className="skeleton mt-2 h-2.5 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
