import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { access_token, uris, playlist_name } = await req.json();

  // Get current user ID
  const userRes = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  const userData = await userRes.json();
  const userId = userData.id;

  // Create playlist
  const playlistRes = await fetch(`https://api.spotify.com/v1/users/${userId}/playlists`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name: playlist_name, public: false }),
  });
  const playlistData = await playlistRes.json();

  // Add tracks
  await fetch(`https://api.spotify.com/v1/playlists/${playlistData.id}/tracks`, {
    method: "POST",
    headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ uris }),
  });

  return NextResponse.json({ playlist: playlistData });
}
