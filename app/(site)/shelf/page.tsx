import type { Metadata } from "next";
import { Collection } from "./Collection";
import "./shelf.css";

export const metadata: Metadata = { title: "The Shelf", description: "Books and stories from The Vantage imprint." };

export default function Shelf() {
  return <Collection />;
}
