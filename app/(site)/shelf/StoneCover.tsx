import Image from "next/image";

export const stoneTitle = "The Spirit of Stone";

export function StoneCover() {
  return (
    <Image src="/images/shelf/spirit-of-stone-front.png" width={941} height={1672}
      alt="Revelatio, Volume I — The Spirit of Stone by Nolan Langford"
      className="block mx-auto w-[84.42%] h-auto shadow-xl" />
  );
}
