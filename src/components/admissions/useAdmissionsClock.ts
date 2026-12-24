"use client";

import { useSyncExternalStore } from "react";
import { hongKongDay } from "@/lib/admissions/model";

function subscribeClock(listener: () => void) {
  const timer = window.setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

const serverTime = () => 0;
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

export function useAdmissionsClock() {
  const now = useSyncExternalStore(subscribeClock, currentMinute, serverTime);
  return { now, day: now ? hongKongDay(new Date(now)) : "" };
}
