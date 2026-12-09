/** A gray pulsing block used while data loads. */
export default function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-[#141428]/[0.08] ${className}`}
    />
  );
}
