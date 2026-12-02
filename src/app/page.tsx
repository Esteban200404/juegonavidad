import { Suspense } from "react";
import SecretSantaApp from "@/components/SecretSantaApp";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-amber-200">
          Cargando Santa Secreto... 🎄
        </div>
      }
    >
      <SecretSantaApp />
    </Suspense>
  );
}
