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

      const responseText = await res.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse JSON response:", responseText);
        throw new Error(`Server error: ${responseText.slice(0, 100)}... (check logs)`);
      }

      if (!res.ok) {
        throw new Error(data.error || `API error: ${res.status}`);
      }

      // Check tracks in data (parsed JSON)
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

    const tracksWithUri = tracks.filter(t => t.uri);
    if (tracksWithUri.length === 0) {
      setMessage("No matched tracks to add to playlist.");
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
          uris: tracksWithUri.map(t => t.uri),
          playlist_name: playlistName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(`Error: ${data.error || "Failed to create playlist"}`);
        setMessageType("error");
        return;
      }

      if (data.playlist?.external_urls?.spotify) {
        setPlaylistUrl(data.playlist.external_urls.spotify);
        setMessage("Playlist created successfully!");
        setMessageType("success");
      } else if (data.warning) {
        setPlaylistUrl(data.playlist?.external_urls?.spotify || "");
        setMessage(data.warning);
        setMessageType("success");
      } else {
        setMessage("Failed to create playlist.");
        setMessageType("error");
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Network error. Please check your connection.";
      setMessage(`Error creating playlist: ${errorMessage}`);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  if (!accessToken) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center p-4" style={{ fontFamily: "Gotham, 'Segoe UI', sans-serif" }}>
        <style>{`
          @font-face {
            font-family: 'Gotham';
            src: url('/Spotify-Font/GothamBold.ttf') format('truetype');
            font-weight: 700;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: 'Gotham';
            src: url('/Spotify-Font/GothamBook.ttf') format('truetype');
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: 'Gotham';
            src: url('/Spotify-Font/GothamLight.ttf') format('truetype');
            font-weight: 300;
            font-style: normal;
            font-display: swap;
          }
          @-webkit-keyframes popIn {
            0% {
              opacity: 0;
              -webkit-transform: scale(0.9);
              transform: scale(0.9);
            }
            100% {
              opacity: 1;
              -webkit-transform: scale(1);
              transform: scale(1);
            }
          }
          @keyframes popIn {
            0% {
              opacity: 0;
              transform: scale(0.9);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }
          .track-success {
            -webkit-animation: popIn 0.4s ease-out;
            animation: popIn 0.4s ease-out;
            border: 2px solid #1DB954 !important;
            background: rgba(29, 185, 84, 0.05) !important;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
            overflow-y: scroll;
          }
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
            width: 0;
            height: 0;
          }
          body, html {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          body::-webkit-scrollbar, html::-webkit-scrollbar {
            display: none;
            width: 0;
            height: 0;
          }
          /* iOS Safari specific fixes */
          input, textarea, select {
            font-size: 16px !important;
            -webkit-appearance: none;
            -webkit-border-radius: 8px;
            border-radius: 8px;
          }
          button {
            -webkit-appearance: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
          }
          a {
            -webkit-tap-highlight-color: transparent;
          }
        `}</style>
        <div className="text-center max-w-md w-full">
          <div className="mb-8">
            <h1 className="text-6xl font-black text-white mb-3" style={{ letterSpacing: '-0.02em' }}>
              Text to
            </h1>
            <h1 className="text-6xl font-black mb-6" style={{ color: '#1DB954', letterSpacing: '-0.02em' }}>
              Spotify
            </h1>
          </div>
          <p className="text-gray-400 mb-10 text-lg">Transform your words into a Spotify playlist</p>
          <button
            className="w-full px-8 py-4 rounded-full text-black font-bold text-lg transition duration-300 hover:scale-105"
            style={{ backgroundColor: '#1DB954' }}
            onClick={() => (window.location.href = "/api/auth/login")}
          >
            Log in with Spotify
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black" style={{ fontFamily: "Gotham, 'Segoe UI', sans-serif" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-5xl font-black text-white mb-2" style={{ letterSpacing: '-0.02em', fontFamily: "Gotham, 'Segoe UI', sans-serif" }}>
            Text to Spotify
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">Generate a Spotify playlist from your words</p>
        </div>

        {/* Two Column Layout - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">

          <style>{`
          @font-face {
            font-family: 'Gotham';
            src: url('/Spotify-Font/GothamBold.ttf') format('truetype');
            font-weight: 700;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: 'Gotham';
            src: url('/Spotify-Font/GothamBook.ttf') format('truetype');
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: 'Gotham';
            src: url('/Spotify-Font/GothamLight.ttf') format('truetype');
            font-weight: 300;
            font-style: normal;
            font-display: swap;
          }
          
          @-webkit-keyframes popIn {
            0% {
              opacity: 0;
              -webkit-transform: scale(0.9);
              transform: scale(0.9);
            }
            100% {
              opacity: 1;
              -webkit-transform: scale(1);
              transform: scale(1);
            }
          }
          
          @keyframes popIn {
            0% {
              opacity: 0;
              transform: scale(0.9);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }
          
          .track-success {
            -webkit-animation: popIn 0.4s ease-out;
            animation: popIn 0.4s ease-out;
            border: 2px solid #1DB954 !important;
            background: rgba(29, 185, 84, 0.05) !important;
          }
          
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
            overflow-y: scroll;
          }
          
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
            width: 0;
            height: 0;
          }
          
          body, html {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          
          body::-webkit-scrollbar, html::-webkit-scrollbar {
            display: none;
            width: 0;
            height: 0;
          }
          
          /* iOS Safari specific fixes */
          input, textarea, select {
            font-size: 16px !important;
            -webkit-appearance: none;
            -webkit-border-radius: 8px;
            border-radius: 8px;
          }
          
          button {
            -webkit-appearance: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
          }
          
          a {
            -webkit-tap-highlight-color: transparent;
          }
        `}</style>
          {/* Left Column - Input */}
          <div>
            <label className="block text-white font-bold mb-3 text-xs sm:text-sm">Enter your sentence</label>
            <textarea
              placeholder="e.g., 'I want happy songs for running in the morning'"
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              className="w-full p-3 sm:p-4 bg-zinc-900 text-white placeholder-gray-500 border border-zinc-700 rounded-lg focus:border-green-500 focus:outline-none resize-none mb-4 sm:mb-6 text-sm"
              rows={5}
              style={{ fontFamily: "Gotham, 'Segoe UI', sans-serif" }}
            />

            <button
              onClick={handleGenerate}
              className="w-full px-4 sm:px-6 py-3 sm:py-3 rounded-full text-black font-bold text-sm sm:text-base transition duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#1DB954' }}
              disabled={loading || !sentence.trim()}
            >
              {loading ? "Generating..." : "Generate Playlist"}
            </button>

            {/* Messages on Left */}
            {message && (
              <div className="p-4 sm:p-6 mb-6 sm:mb-8 mt-4 sm:mt-6">
                <p className={`font-bold text-xs sm:text-sm mb-4 ${messageType === "success" ? "text-green-400" : "text-red-400"}`}>
                  {messageType === "success" ? "✅" : "❌"} {message}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Results */}
          <div>
            {tracks.length > 0 ? (
              <>
                <h2 className="text-xl sm:text-2xl font-black text-white mb-4 sm:mb-6" style={{ letterSpacing: '-0.01em' }}>
                  Generated Tracks
                </h2>

                <div className="space-y-2 mb-6 sm:mb-8 max-h-96 overflow-y-auto hide-scrollbar">
                  {tracks.map((track, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-3 sm:gap-4 bg-zinc-900 p-2 sm:p-3 rounded-lg hover:bg-zinc-800 transition group ${track.uri ? 'track-success border-2 border-green-500' : 'border border-zinc-700'
                        }`}
                    >
                      {track.image && (
                        <img
                          src={track.image}
                          alt={track.name}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold truncate text-xs sm:text-sm">{track.name}</p>
                        <p className="text-gray-400 text-xs truncate">{track.artist}</p>
                      </div>
                      {track.uri ? (
                        <div className="flex items-center gap-2">
                          <span className="text-green-400 font-bold text-lg hidden sm:block">✓</span>
                          <a
                            href={track.url || `spotify:track:${track.uri.split(":")[2]}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 sm:px-4 py-2 rounded-full text-black font-bold text-xs sm:text-sm whitespace-nowrap flex-shrink-0 transition duration-300 hover:scale-105"
                            style={{ backgroundColor: '#1DB954' }}
                          >
                            Play
                          </a>
                        </div>
                      ) : (
                        <span className="px-2 sm:px-4 py-2 text-gray-500 text-xs flex-shrink-0">No match</span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Playlist Name & Create */}
                <div className="border-t border-zinc-700 pt-4 sm:pt-6">
                  <label className="block text-white font-bold mb-3 text-xs sm:text-sm">Playlist Name</label>
                  <input
                    type="text"
                    value={playlistName}
                    onChange={(e) => setPlaylistName(e.target.value)}
                    placeholder="My Awesome Playlist"
                    className="w-full p-3 sm:p-4 bg-zinc-900 text-white placeholder-gray-500 border border-zinc-700 rounded-lg focus:border-green-500 focus:outline-none mb-4 sm:mb-6 text-sm"
                    style={{ fontFamily: "Gotham, 'Segoe UI', sans-serif" }}
                  />

                  <button
                    onClick={handleCreatePlaylist}
                    className="w-full px-4 sm:px-6 py-3 sm:py-4 rounded-full text-black font-bold text-sm sm:text-lg transition duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: '#1DB954' }}
                    disabled={loading || tracks.filter(t => t.uri).length === 0}
                  >
                    {loading ? "Creating..." : "Create Playlist"}
                  </button>

                  {/* Success Message with Playlist Link */}
                  {playlistUrl && (
                    <a
                      href={playlistUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-4 sm:mt-6 px-4 sm:px-6 py-3 rounded-full text-black font-bold text-sm sm:text-base transition duration-300 hover:scale-105 w-full text-center"
                      style={{ backgroundColor: '#1DB954' }}
                    >
                      Open on Spotify
                    </a>
                  )}
                </div>
              </>
            ) : (
              <div className="text-gray-400 text-center py-8 sm:py-12">
                <p className="text-xs sm:text-sm">Your generated tracks will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
