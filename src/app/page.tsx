import { Converter } from "@/components/converter";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-xl w-full flex flex-col items-center gap-12">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            HEIC to JPG
          </h1>
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            Convert your HEIC images instantly in your browser. <br />
            Secure, private, and fast.
          </p>
        </div>

        <Converter />

        <footer className="text-sm text-zinc-400 dark:text-zinc-600">
          &copy; {new Date().getFullYear()} Minimal Converters
        </footer>
      </div>
    </main>
  );
}
