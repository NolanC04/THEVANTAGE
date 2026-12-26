import type { Metadata } from "next";
import { OnePager } from "../Views";

export const metadata: Metadata = { title: "Nocturnes on the Shelf" };

export default function Page() {
  return <OnePager set="nocturnes" />;
}
