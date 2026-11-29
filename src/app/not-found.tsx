import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F7F5] px-4">
      <div className="max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-center space-y-3 shadow-xs">
        <h1 className="text-base font-semibold text-stone-900">Page not found</h1>
        <p className="text-xs text-stone-600">
          Return to Aire to view live urban air quality and daily guidance.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}

