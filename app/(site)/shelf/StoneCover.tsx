export const stoneTitle = "The Spirit of Stone";

export function StoneCover() {
  return (
    <span className="relative block w-full aspect-[2/3] bg-[#0c0a08] text-[#f1ce90] text-center shadow-xl"
      style={{ containerType: "inline-size", boxShadow: "inset 0 0 0 1px #ac8950, inset 0 0 0 5px #0c0a08, inset 0 0 0 6px #ac8950" }}>
      <span className="absolute inset-x-0 top-[9%] uppercase leading-none tracking-wide" style={{ fontSize: "11cqw" }}>The Spirit<br />of Stone</span>
      <span className="absolute inset-x-[4%] top-[29%] h-[54%] bg-center bg-cover" style={{ backgroundImage: "url(/images/paintings/iron-key-on-marble.jpg)", maskImage: "linear-gradient(transparent, black 16%, black 84%, transparent)" }} />
      <span className="absolute inset-x-0 bottom-[8%] uppercase tracking-[.22em]" style={{ fontSize: "5.2cqw" }}>Nolan Langford</span>
    </span>
  );
}
