import type { Metadata } from "next";
import {
  JupasScoresIndexPage,
  jupasScoresIndexMetadata,
} from "@/components/JupasScoresPages";

export const metadata: Metadata = jupasScoresIndexMetadata("tc");

export default function Page() {
  return <JupasScoresIndexPage locale="tc" />;
}
