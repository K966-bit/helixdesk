import { createClient } from "@supabase/supabase-js";

async function bootstrapAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Make sure to run with --env-file=.env.local");
    process.exit(1);
  }

  const email = "korircare@gmail.com";
  const password = "Korir$$##";

  console.log(`Connecting to Supabase at ${url}...`);

  const supabase = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  console.log(`Checking if user ${email} exists...`);

  // Try to create the user directly
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  let userId: string;

  if (authError) {
    if (authError.message.includes("already registered") || authError.message.includes("User already exists")) {
      console.log(`User ${email} already exists in auth.users. Fetching their ID...`);
      // Since we know the user exists, we can fetch them via listUsers filtering by email
      // Not perfectly efficient, but works for a bootstrap script. Or just rely on the error failing safe.
      // Easiest is to search for the user by email:
      const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
      if (listError) {
        console.error("Failed to list users to find existing ID:", listError);
        process.exit(1);
      }
      
      const existingUser = listData.users.find(u => u.email === email);
      if (!existingUser) {
        console.error("User supposedly exists, but could not be found in listUsers().");
        process.exit(1);
      }
      
      userId = existingUser.id;
      
      // Optionally update their password to make sure it matches Korir$$##
      console.log("Updating password to ensure access...");
      await supabase.auth.admin.updateUserById(userId, { password });

    } else {
      console.error("Error creating user:", authError);
      process.exit(1);
    }
  } else {
    console.log("User successfully created in auth.users.");
    userId = authData.user!.id;
  }

  console.log(`Ensuring profile exists for user ID: ${userId}`);

  // Fetch the current profile to see if it exists
  const { data: profile, error: profileFetchError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  if (profileFetchError && profileFetchError.code !== "PGRST116") {
    console.error("Error fetching profile:", profileFetchError);
    process.exit(1);
  }

  if (profile) {
    console.log(`Profile found. Current role: ${profile.role}`);
    if (profile.role !== "admin") {
      console.log("Updating role to admin...");
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ role: "admin", is_active: true })
        .eq("id", userId);
      
      if (updateError) {
        console.error("Error updating profile role:", updateError);
        process.exit(1);
      }
      console.log("Role successfully updated to admin.");
    } else {
      console.log("Role is already admin. Ensure active status...");
      await supabase.from("profiles").update({ is_active: true }).eq("id", userId);
    }
  } else {
    console.log("Profile not found. Creating profile with admin role...");
    const { error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        email: email,
        full_name: "Admin User",
        role: "admin",
        is_active: true,
        must_reset_password: false,
      });

    if (insertError) {
      console.error("Error inserting custom profile:", insertError);
      process.exit(1);
    }
    console.log("Profile successfully created.");
  }

  console.log("\n==================================");
  console.log("SUCCESS! Admin Bootstrapping Complete.");
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log("==================================\n");
}

bootstrapAdmin().catch((err) => {
  console.error("Fatal exception during bootstrap:", err);
  process.exit(1);
});
