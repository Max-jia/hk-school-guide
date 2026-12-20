import type { Metadata } from "next";
import {
  JupasScoresIndexPage,
  jupasScoresIndexMetadata,
} from "@/components/JupasScoresPages";

export const metadata: Metadata = jupasScoresIndexMetadata("sc");

export default function Page() {
  return <JupasScoresIndexPage locale="sc" />;
}
