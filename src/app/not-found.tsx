import Link from "next/link";
import { TrimmedPage } from "@/components/theme/TeamTrim";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <TrimmedPage>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-title text-4xl font-bold">League not found</h1>
        <p className="text-fog-300">Check the link, or create a new league or open the demo league.</p>
        <Link href="/" className={buttonClasses("primary")}>
          Back to Courtline
        </Link>
      </main>
    </TrimmedPage>
  );
}
