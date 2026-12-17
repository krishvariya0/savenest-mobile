import type { SupabaseClient } from "@supabase/supabase-js";
export async function closeAccount(
  db: SupabaseClient | null,
  password: string,
) {
  if (!db || !password) throw Error("Enter your password to continue.");
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user?.email) throw Error("Please sign in again.");
  const auth = await db.auth.signInWithPassword({
    email: user.email,
    password,
  });
  if (auth.error) throw auth.error;
  const result = await db.rpc("savenest_close_account");
  if (result.error) throw result.error;
  await db.auth.signOut({ scope: "local" });
}
