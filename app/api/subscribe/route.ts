import { NextResponse } from "next/server"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
  }

  const email = typeof body === "object" && body !== null && "email" in body && typeof body.email === "string"
    ? body.email.trim().toLowerCase()
    : ""

  if (!email || email.length > 254 || !emailPattern.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !anonKey) {
    return NextResponse.json({ error: "Newsletter signup is temporarily unavailable because the database connection is not configured." }, { status: 503 })
  }

  try {
    const response = await fetch(
      \`\${supabaseUrl.replace(/\/$/, "")}/rest/v1/subscribers\`,
      {
        method: "POST",
        headers: {
          apikey: anonKey,
          Authorization: \`Bearer \${anonKey}\`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ email }),
        cache: "no-store",
      }
    )

    if (response.ok) {
      return NextResponse.json({ message: "Thanks! Your email has been added to the deal alerts list." })
    }

    const detail = await response.text()
    if (response.status === 409 || /duplicate key|unique constraint/i.test(detail)) {
      return NextResponse.json({ message: "This email is already subscribed." })
    }
    if (response.status === 404 || /relation .* does not exist|could not find the table/i.test(detail)) {
      return NextResponse.json({ error: "Newsletter database table is not set up yet. No subscription was saved." }, { status: 503 })
    }
    if (response.status === 401 || response.status === 403) {
      return NextResponse.json({ error: "Newsletter database permissions are not configured. No subscription was saved." }, { status: 503 })
    }
    return NextResponse.json({ error: "We couldn't save your subscription. Please try again later." }, { status: 502 })
  } catch {
    return NextResponse.json({ error: "Could not connect to the newsletter database. Please try again later." }, { status: 502 })
  }
}
