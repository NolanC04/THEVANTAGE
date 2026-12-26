import type { Metadata } from "next";
import { OnePager } from "../Views";

export const metadata: Metadata = { title: "The books" };

export default function Page() {
  return <OnePager set="books" />;
}
