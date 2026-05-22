"use client";

import { useState } from "react";
import { StartScreen } from "@/components/StartScreen";
import { DisneyCamera } from "@/components/DisneyCamera";

export default function Home() {
  const [hasStarted, setHasStarted] = useState(false);
  const [userData, setUserData] = useState({ name: "", color: "" });

  const handleStart = (name: string, color: string) => {
    setUserData({ name, color });
    setHasStarted(true);
  };

  return (
    <main className="min-h-screen bg-slate-900 font-[family-name:var(--font-geist-sans)]">
      {!hasStarted ? (
        <StartScreen onStart={handleStart} />
      ) : (
        <DisneyCamera userName={userData.name} drawColor={userData.color} />
      )}
    </main>
  );
}
