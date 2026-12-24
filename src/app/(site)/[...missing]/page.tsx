import { notFound } from "next/navigation";

/**
 * Claims every URL no other route has. Next reloads the whole document for a
 * link that matches no route; matching here keeps unknown links inside the app.
 */
export default function MissingPage() {
  notFound();
}
