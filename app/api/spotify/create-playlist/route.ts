import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { access_token, uris, playlist_name } = await req.json();

    // Validate input
    if (!access_token || !uris || !playlist_name) {
      return NextResponse.json(
        { error: "Missing required fields: access_token, uris, playlist_name" },
        { status: 400 }
      );
    }

    // Get current user ID
    const userRes = await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    if (!userRes.ok) {
      const errorData = await userRes.json();
      return NextResponse.json(
        { error: `Failed to get user info: ${errorData.error?.message || userRes.statusText}` },
        { status: userRes.status }
      );
    }

    const userData = await userRes.json();
    const userId = userData.id;

    if (!userId) {
      return NextResponse.json(
        { error: "Could not retrieve user ID from Spotify" },
        { status: 400 }
      );
    }

    // Create playlist
    const playlistRes = await fetch(`https://api.spotify.com/v1/users/${userId}/playlists`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: playlist_name, public: false }),
    });

    if (!playlistRes.ok) {
      const errorData = await playlistRes.json();
      return NextResponse.json(
        { error: `Failed to create playlist: ${errorData.error?.message || playlistRes.statusText}` },
        { status: playlistRes.status }
      );
    }

    const playlistData = await playlistRes.json();

    if (!playlistData.id) {
      return NextResponse.json(
        { error: "Playlist created but no ID returned" },
        { status: 400 }
      );
    }

    // Add tracks
    if (uris.length > 0) {
      const tracksRes = await fetch(`https://api.spotify.com/v1/playlists/${playlistData.id}/tracks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uris }),
      });

      if (!tracksRes.ok) {
        const errorData = await tracksRes.json();
        console.error("Failed to add tracks:", errorData);
        // Still return the playlist even if tracks fail
        return NextResponse.json(
          { 
            playlist: playlistData,
            warning: `Playlist created but failed to add some tracks: ${errorData.error?.message || tracksRes.statusText}`
          },
          { status: 200 }
        );
      }
    }

    return NextResponse.json({ playlist: playlistData });
  } catch (error) {
    console.error("Playlist creation error:", error);
    return NextResponse.json(
      { error: `Server error: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    );
  }
}
