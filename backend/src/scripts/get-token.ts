import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

const rl = createInterface({ input: stdin, output: stdout });

try {
  const email = await rl.question("Email: ");
  const password = await rl.question("Password: ");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  console.log("\nLogin successful!");
  console.log("User ID:", data.user.id);
  console.log("\nAccess token:\n", data.session.access_token);
} catch (error) {
  console.error("Login failed:", error);
} finally {
  rl.close();
}
