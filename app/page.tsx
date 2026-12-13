import { Cover } from "./playground/Editorial";
import { VisitorCursor } from "@/features/visitor-cursor/VisitorCursor";

export const metadata = {
  title: "Behind the code | 2026 edition",
  description: "A personal look at the software I build and the decisions that shape it.",
};

export default function Home() {
  return (
    <main data-theme="dark">
      <VisitorCursor />
      <Cover landing />
    </main>
  );
}
