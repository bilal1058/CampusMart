import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const session = await getSession();
  let wishlistCount = 0;

  if (session) {
    try {
      wishlistCount = await db.wishlistItem.count({
        where: { userId: session.userId },
      });
    } catch {
      wishlistCount = 0;
    }
  }

  return (
    <NavbarClient
      user={
        session
          ? {
              userId: session.userId,
              name: session.name,
              email: session.email,
              role: session.role,
            }
          : null
      }
      wishlistCount={wishlistCount}
    />
  );
}
