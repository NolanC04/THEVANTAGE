import type { Metadata } from "next";
import { Workbooks } from "../Views";

export const metadata: Metadata = { title: "Free Workbooks" };

export default function Page() {
  return <Workbooks />;
}
