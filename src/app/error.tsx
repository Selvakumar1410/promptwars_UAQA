"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F7F5] px-4">
      <div className="max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-center space-y-3 shadow-xs">
        <h1 className="text-base font-semibold text-stone-900">Something went wrong</h1>
        <p className="text-xs text-stone-600">
          We couldn&apos;t load the latest air quality view. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}

