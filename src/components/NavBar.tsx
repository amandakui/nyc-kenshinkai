import Link from "next/link";
import { getCurrentUser } from "@/lib/current-user";
import { SignOutButton } from "@/components/SignOutButton";

export async function NavBar() {
  const { profile } = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 bg-navy text-white">
      <div className="mx-auto max-w-5xl flex items-center justify-between px-4 py-3">
        <Link href="/schedule" className="font-bold text-lg tracking-tight">
          NYC Kenshinkai
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/schedule" className="tap-target px-3 py-2 rounded-lg hover:bg-white/10 flex items-center">
            Schedule
          </Link>
          {profile?.role === "admin" && (
            <Link href="/admin" className="tap-target px-3 py-2 rounded-lg hover:bg-white/10 flex items-center">
              Admin
            </Link>
          )}
          {profile ? (
            <>
              <Link href="/profile" className="tap-target px-3 py-2 rounded-lg hover:bg-white/10 flex items-center">
                Profile
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="tap-target px-3 py-2 rounded-lg bg-white text-navy font-semibold flex items-center"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
