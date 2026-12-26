import type { Metadata } from "next";
import { OnePager } from "../Views";

export const metadata: Metadata = { title: "The Narrative Vantage" };

export default function Page() {
  return <OnePager set="books" />;
}
