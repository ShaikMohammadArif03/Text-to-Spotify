import { NextResponse } from "next/server";

export async function GET() {
  const redirectUri =
    process.env.NODE_ENV === "production"
      ? process.env.SPOTIFY_REDIRECT_URI_PROD
      : process.env.SPOTIFY_REDIRECT_URI_LOCAL;

  if (!redirectUri) {
    console.error("Missing SPOTIFY_REDIRECT_URI. Env:", process.env.NODE_ENV);
    console.error("Local:", process.env.SPOTIFY_REDIRECT_URI_LOCAL);
    console.error("Prod:", process.env.SPOTIFY_REDIRECT_URI_PROD);
    return NextResponse.json({ error: "Redirect URI not set" }, { status: 500 });
  }

  const params = new URLSearchParams({
    client_id: process.env.SPOTIFY_CLIENT_ID || "",
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "playlist-modify-public playlist-modify-private",
  });

  return NextResponse.redirect(`https://accounts.spotify.com/authorize?${params}`);
}
