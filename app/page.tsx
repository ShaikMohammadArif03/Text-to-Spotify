'use client';

import { useState, useEffect } from "react";

interface Track {
  name: string;
  artist: string;
  uri?: string;
  url?: string;
  image?: string;
}

export default function Home() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sentence, setSentence] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playlistName, setPlaylistName] = useState("Generated Playlist");
  const [playlistUrl, setPlaylistUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("access_token");
    if (token) {
      setAccessToken(token);
      window.history.replaceState({}, document.title, "/");
    }
  }, []);

  const handleGenerate = async () => {
    if (!sentence || !accessToken) {
      setMessage("Please log in and enter a sentence.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");
    setTracks([]);
    setPlaylistUrl("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `API error: ${res.status}`);
      }

      const data = await res.json();
      if (data.tracks && Array.isArray(data.tracks)) {
        setTracks(data.tracks);
        setMessage("Tracks generated successfully!");
        setMessageType("success");
      } else {
        setMessage("No tracks found.");
        setMessageType("error");
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Error generating tracks.";
      setMessage(`Error: ${errorMessage}`);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async () => {
    if (!accessToken || tracks.length === 0) {
      setMessage("No tracks to create playlist.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/spotify/create-playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: accessToken,
          uris: tracks.filter(t => t.uri).map(t => t.uri),
          playlist_name: playlistName,
        }),
      });

      const data = await res.json();

      if (data.playlist?.external_urls?.spotify) {
        setPlaylistUrl(data.playlist.external_urls.spotify);
        setMessage("Playlist created successfully!");
        setMessageType("success");
      } else {
        setMessage("Failed to create playlist.");
        setMessageType("error");
      }
    } catch (err) {
      console.error(err);
      setMessage("Error creating playlist.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  if (!accessToken) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-black flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
          <h1 className="text-4xl font-bold mb-4 text-green-600">🎵 Playlist Gen</h1>
          <p className="text-gray-600 mb-8">Transform your words into a Spotify playlist</p>
          <button
            className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition duration-200 shadow-lg hover:shadow-xl"
            onClick={() => (window.location.href = "/api/auth/login")}
          >
            Log in with Spotify
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-black p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 pt-8">
          <h1 className="text-5xl font-bold text-white mb-3">🎵 Playlist Generator</h1>
          <p className="text-green-200 text-lg">Transform your words into a Spotify playlist</p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <label className="block text-gray-700 font-semibold mb-4">Enter your sentence:</label>
          <textarea
            placeholder="e.g., 'I want happy songs for running in the morning'"
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-green-600 focus:outline-none resize-none text-black"
            rows={4}
          />

          <button
            onClick={handleGenerate}
            className="w-full mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !sentence.trim()}
          >
            {loading ? "⏳ Generating Tracks..." : "🎸 Generate Tracks"}
          </button>
        </div>

        {/* Tracks Section */}
        {tracks.length > 0 && (
          <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Generated Tracks ({tracks.length})</h2>
            
            <div className="grid gap-3 mb-8 max-h-80 overflow-y-auto">
              {tracks.map((track, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition">
                  {track.image && (
                    <img
                      src={track.image}
                      alt={track.name}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{track.name}</p>
                    <p className="text-gray-600 text-sm truncate">{track.artist}</p>
                  </div>
                  {track.uri ? (
                    <a
                      href={track.url || `spotify:track:${track.uri.split(":")[2]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition duration-200 whitespace-nowrap flex-shrink-0"
                    >
                      🎧 Listen
                    </a>
                  ) : (
                    <span className="ml-4 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg text-sm flex-shrink-0">No match</span>
                  )}
                </div>
              ))}
            </div>

            {/* Playlist Name & Create */}
            <div className="border-t-2 pt-6">
              <label className="block text-gray-700 font-semibold mb-3">Playlist Name:</label>
              <input
                type="text"
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                placeholder="My Awesome Playlist"
                className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-green-600 focus:outline-none mb-6 text-black"
              />

              <button
                onClick={handleCreatePlaylist}
                className="w-full px-6 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                disabled={loading || tracks.filter(t => t.uri).length === 0}
              >
                {loading ? "⏳ Creating Playlist..." : "✨ Create Playlist on Spotify"}
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        {message && (
          <div className={`rounded-lg shadow-xl p-6 mb-8 ${messageType === "success" ? "bg-green-100 border-l-4 border-green-600" : "bg-red-100 border-l-4 border-red-600"}`}>
            <p className={`font-semibold ${messageType === "success" ? "text-green-800" : "text-red-800"}`}>
              {messageType === "success" ? "✅" : "❌"} {message}
            </p>
            
            {playlistUrl && (
              <a
                href={playlistUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition duration-200 shadow-lg hover:shadow-xl"
              >
                🎵 Open Playlist on Spotify
              </a>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
