import { redirect } from "next/navigation";

/** Cohorts and Launchpad are one thing: Launchpad Cohorts. */
export default function Cohort() {
  redirect("/launchpad");
}
