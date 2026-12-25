import { redirect } from "next/navigation";

/** The old library index. The imprint now lives on The Shelf. */
export default function Library() {
  redirect("/shelf");
}
