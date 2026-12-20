import type { Metadata } from "next";
import {
  EnJupasScoresIndexPage,
  enJupasScoresIndexMetadata,
} from "@/components/en/EnJupasScoresPages";

export const metadata: Metadata = enJupasScoresIndexMetadata();

export default function Page() {
  return <EnJupasScoresIndexPage />;
}
