import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { sentence } = await req.json();
    const cleanedSentence = sentence.replace(/[^a-zA-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    const words = cleanedSentence.split(" ");

    async function getSpotifyToken() {
      const creds = Buffer.from(
        process.env.SPOTIFY_CLIENT_ID + ":" + process.env.SPOTIFY_CLIENT_SECRET
      ).toString("base64");

      const res = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${creds}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
      });

      const data = await res.json();
      return data.access_token;
    }

    const accessToken = await getSpotifyToken();
    const tracks: { name: string; artist: string; url: string; uri: string; image?: string }[] = [];

    let i = 0;
    while (i < words.length) {
      let phrase = words[i];
      let found = false;
      let j = i;

      while (j < words.length && !found) {
        const res = await fetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(phrase)}&type=track&limit=50`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const json = await res.json();
        const exactMatch = json?.tracks?.items?.find(
          (t: any) => t.name.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase() === phrase
        );

        if (exactMatch) {
          tracks.push({
            name: exactMatch.name,
            artist: exactMatch.artists[0].name,
            url: exactMatch.external_urls.spotify,
            uri: exactMatch.uri,
            image: exactMatch.album?.images?.[0]?.url,
          });
          found = true;
        } else {
          j++;
          if (j < words.length) phrase += " " + words[j];
        }
      }

      if (!found) {
        tracks.push({
          name: `[No match found for "${phrase}"]`,
          artist: "-",
          url: "#",
          uri: "",
        });
      }

      i = j + 1;
    }

    // Return track URIs along with names and URLs
    return NextResponse.json({
      tracks,
      uris: tracks.filter(t => t.uri).map(t => t.uri),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
