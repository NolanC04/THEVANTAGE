import type { Metadata } from "next";
import { Together } from "./Views";

export const metadata: Metadata = { title: "The Shelf", description: "Books and stories from The Vantage imprint." };

export default function Shelf() {
  return <Together />;
}
