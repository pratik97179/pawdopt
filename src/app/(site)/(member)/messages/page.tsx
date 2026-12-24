import type { Metadata } from "next";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

export const metadata: Metadata = { title: "Messages" };

/** Holds the inbox's place until owners and adopters can talk. */
export default function MessagesPage() {
  return (
    <StatusPage message="Messages are on their way." detail="Soon you'll talk to a pet's owner here, once they accept you." photo="messages">
      <Action href="/pets">Browse pets</Action>
    </StatusPage>
  );
}
