import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/backend/db";

const forgotPasswordSchema = z.object({
  email: z.string().email("Please provide a valid email address."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = forgotPasswordSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.flatten().fieldErrors.email?.[0] || "Invalid email address." },
        { status: 400 }
      );
    }

    const { email } = validated.data;

    if (!hasSupabaseConfig()) {
      return NextResponse.json(
        {
          error:
            "Password reset email delivery is not configured in this environment. Please contact support or verify Supabase Auth settings.",
        },
        { status: 503 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${appUrl}/login?reset=sent`,
    });

    if (error) {
      return NextResponse.json(
        {
          error:
            error.message ||
            "Unable to send password reset email right now. Please verify your Supabase Auth SMTP configuration.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "If an account exists for this email, a password reset link has been sent via Supabase Auth.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to process password reset request." },
      { status: 500 }
    );
  }
}
