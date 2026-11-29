import { notFound } from "next/navigation";

/** Any address that matches no page renders the atlas 404 inside the site layout. */
export default function CatchAll() {
  notFound();
}
