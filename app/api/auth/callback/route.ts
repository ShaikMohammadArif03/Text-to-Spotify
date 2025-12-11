import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    // Log query params for debugging
    console.log("Full callback URL:", url.toString());
    console.log("Query params:", url.searchParams.toString());

    const code = url.searchParams.get("code");
    const error = url.searchParams.get("error");

    if (error) {
      console.error("Spotify returned error:", error);
      return NextResponse.json({ error: `Spotify returned error: ${error}` }, { status: 400 });
    }

    if (!code) {
      console.error("No authorization code in callback URL");
      return NextResponse.json({ error: "Authorization code missing from callback URL" }, { status: 400 });
    }

    const redirectUri = process.env.NODE_ENV === "production"
      ? process.env.SPOTIFY_REDIRECT_URI_PROD
      : process.env.SPOTIFY_REDIRECT_URI_LOCAL;

    if (!redirectUri) {
      console.error("Redirect URI not set in environment variables");
      return NextResponse.json({ error: "Redirect URI not set" }, { status: 500 });
    }

    // Encode client credentials
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error("Client ID or Client Secret missing");
      return NextResponse.json({ error: "Spotify client credentials missing" }, { status: 500 });
    }

    const creds = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    // Exchange authorization code for access token
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${creds}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenRes.json();
    console.log("Token exchange response:", tokenData);

    if (!tokenData.access_token) {
      console.error("No access token received from Spotify");
      return NextResponse.json({ error: "No access token received", details: tokenData }, { status: 500 });
    }

    // Success: redirect to frontend page with access token
    const callbackUrl = new URL("/?access_token=" + tokenData.access_token, req.url);
    return NextResponse.redirect(callbackUrl);
  } catch (err) {
    console.error("Callback route unexpected error:", err);
    return NextResponse.json({ error: "Callback route failed", details: err }, { status: 500 });
  }
}
