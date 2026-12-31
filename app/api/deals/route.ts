import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "")
  const supabaseUrl = rawUrl
    ? (/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`)
    : ""
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim()

  if (!supabaseUrl || !anonKey) {
    const missing = [
      !supabaseUrl ? "NEXT_PUBLIC_SUPABASE_URL" : "",
      !anonKey ? "NEXT_PUBLIC_SUPABASE_ANON_KEY" : "",
    ].filter(Boolean)

    const message = `Missing environment variable(s): ${missing.join(", ")}`
    return NextResponse.json(
      { deals: [], status: `Error: ${message}`, error: message },
      { status: 500 }
    )
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/deals?select=*&order=created_at.desc`,
      {
        cache: "no-store",
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
      }
    )

    const responseText = await response.text()

    if (!response.ok) {
      const message = `Supabase HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`
      return NextResponse.json(
        {
          deals: [],
          status: `Error: ${message}`,
          error: message,
          details: responseText,
        },
        { status: response.status >= 400 && response.status < 600 ? response.status : 502 }
      )
    }

    let deals: unknown
    try {
      deals = responseText ? JSON.parse(responseText) : []
    } catch {
      return NextResponse.json(
        {
          deals: [],
          status: "Error: Supabase returned invalid JSON",
          error: "Supabase returned invalid JSON",
          details: responseText,
        },
        { status: 502 }
      )
    }

    if (!Array.isArray(deals)) {
      return NextResponse.json(
        {
          deals: [],
          status: "Error: Supabase response was not an array",
          error: "Supabase response was not an array",
        },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { deals, status: `Loaded: ${deals.length} deals` },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      { deals: [], status: `Error: ${message}`, error: message },
      { status: 502 }
    )
  }
}
