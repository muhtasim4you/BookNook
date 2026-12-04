"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function RequireAuth({ children }) {
  const { data, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !data?.user) {
      router.replace(`/sign-in?callbackURL=${encodeURIComponent(pathname)}`);
    }
  }, [data?.user, isPending, pathname, router]);

  if (isPending || !data?.user) {
    return (
      <div className="auth-loading" role="status">
        <span className="spinner" />
        <p>{isPending ? "Checking your library pass…" : "Taking you to sign in…"}</p>
        {!isPending && (
          <Link className="text-link" href={`/sign-in?callbackURL=${encodeURIComponent(pathname)}`}>
            Continue to sign in
          </Link>
        )}
      </div>
    );
  }

  return children;
}
