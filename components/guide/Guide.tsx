"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { usePathname } from "next/navigation";
import ByteSprite from "@/components/guide/ByteSprite";
import { useTrack } from "@/utils/music";

// The chat window is only downloaded once a visitor clicks the bot.
const ByteChat = dynamic(() => import("@/components/guide/ByteChat"), { ssr: false });

function Byte() {
  const [open, setOpen] = useState(false);
  const [woken, setWoken] = useState(false);
  const playing = useTrack();

  return <>
    {!open && <button type="button" className="byte-toggle" data-sfx data-cursor="CHAT" aria-haspopup="dialog" aria-label="Chat with Byte, the guide bot"
      onClick={() => { setWoken(true); setOpen(true); }}>
      <span className="byte-hint" aria-hidden="true">Ask Byte</span>
      <ByteSprite mood={playing ? "music" : "idle"} />
    </button>}
    {/* It stays mounted after closing, so the conversation is still there next time. */}
    {woken && <ByteChat open={open} onClose={() => setOpen(false)} />}
  </>;
}

export default function Guide() {
  // The resume view stays quiet for quick reading.
  return usePathname() === "/resume" ? null : <Byte />;
}
