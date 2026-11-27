"use client";

import Overlay from "@/components/room/Overlay";
import { useRoom } from "@/store/useRoom";
import SettingsPanel from "./SettingsPanel";

export default function SettingsDialog({ user }: { user: { name: string; email: string } }) {
  const closeOverlay = useRoom((state) => state.closeOverlay);

  return (
    <Overlay
      title="Your file"
      eyebrow="settings & account"
      onClose={closeOverlay}
    >
      <SettingsPanel user={user} />
      <p className="mono mt-4 border-t-2 border-[color:var(--ink)] pt-3 leading-relaxed text-[color:var(--grey-2)]">
        Blot keeps no chat history anywhere. Deleting the account removes everything
        else that exists: one name, one email, one password hash, and the session.
      </p>
    </Overlay>
  );
}
