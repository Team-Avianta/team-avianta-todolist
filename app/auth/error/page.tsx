import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 flex items-center justify-center p-5">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm md:p-8">
        <h1 className="text-2xl font-bold">Confirmation link unavailable</h1>
        <p className="mt-3 text-sm text-slate-600">
          This email confirmation link is invalid or expired. Try signing in
          or create your account again to request a new link.
        </p>
        <div className="mt-6 flex justify-center gap-4 text-sm font-semibold">
          <Link href="/login" className="text-blue-600 hover:underline">
            Log in
          </Link>
          <Link href="/signup" className="text-blue-600 hover:underline">
            Sign up
          </Link>
        </div>
      </section>
    </main>
  );
}
