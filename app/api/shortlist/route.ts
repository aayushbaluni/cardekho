import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId");
  const userId = request.nextUrl.searchParams.get("userId");

  if (!sessionId && !userId) {
    return NextResponse.json({ error: "sessionId or userId required" }, { status: 400 });
  }

  const supabase = createServerClient();
  let query = supabase
    .from("shortlists")
    .select("car_id, created_at")
    .order("created_at", { ascending: false });

  if (userId) {
    query = query.eq("user_id", userId);
  } else {
    query = query.eq("session_id", sessionId!);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data?.map((d) => d.car_id) || [] });
}

export async function POST(request: NextRequest) {
  try {
    const { carId, sessionId, userId } = await request.json();
    if (!carId || (!sessionId && !userId)) {
      return NextResponse.json({ error: "carId and sessionId/userId required" }, { status: 400 });
    }

    const supabase = createServerClient();
    const { error } = await supabase.from("shortlists").upsert(
      {
        car_id: carId,
        session_id: sessionId || null,
        user_id: userId || null,
      },
      { onConflict: userId ? "user_id,car_id" : "session_id,car_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { carId, sessionId, userId, clearAll } = await request.json();

    const supabase = createServerClient();

    if (clearAll) {
      if (!userId) {
        return NextResponse.json({ error: "userId required for clearAll" }, { status: 400 });
      }

      const { error } = await supabase.from("shortlists").delete().eq("user_id", userId);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true });
    }

    if (!carId) {
      return NextResponse.json({ error: "carId required" }, { status: 400 });
    }

    let query = supabase.from("shortlists").delete().eq("car_id", carId);

    if (userId) {
      query = query.eq("user_id", userId);
    } else if (sessionId) {
      query = query.eq("session_id", sessionId);
    }

    const { error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
