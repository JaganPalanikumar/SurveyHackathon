import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "../../../lib/supabaseServer";

type RequestBody = {
  text?: string;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RequestBody;
    const rawText = body?.text;

    if (typeof rawText !== "string") {
      return NextResponse.json(
        { ok: false, error: "Missing or invalid 'text' field." },
        { status: 400 },
      );
    }

    const text = rawText.trim();

    if (!text) {
      return NextResponse.json(
        { ok: false, error: "Text must not be empty." },
        { status: 400 },
      );
    }

    if (text.length > 500) {
      return NextResponse.json(
        { ok: false, error: "Text must be at most 500 characters." },
        { status: 400 },
      );
    }

    const supabase = supabaseServer();

    const { data, error } = await supabase
      .from("submissions")
      .insert({ text })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { ok: false, error: error.message ?? "Failed to save submission." },
        { status: 500 },
      );
    }

    if (!data || typeof (data as { id?: unknown }).id !== "number") {
      console.error("Supabase insert returned invalid data:", data);
      return NextResponse.json(
        { ok: false, error: "Failed to save submission." },
        { status: 500 },
      );
    }

    const { id } = data as { id: number };

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Error handling /api/submit request:", error);
    return NextResponse.json(
      { ok: false, error: "Internal server error." },
      { status: 500 },
    );
  }
}


