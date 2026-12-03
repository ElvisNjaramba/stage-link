import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Radio, Video } from "lucide-react";
import { fetchLiveStreams } from "../api/streams";
import { useAuth } from "../hooks/useAuth";

export default function LiveNow() {
  const { user } = useAuth();
  const { data: streams, isLoading, isError, refetch } = useQuery({
    queryKey: ["streams", "live"],
    queryFn: fetchLiveStreams,
    refetchInterval: 10_000,
    staleTime: 0,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="font-bold text-xl text-gray-900">CreatorSpace</Link>
          {user?.role === "creator" && (
            <Link
              to="/studio/live"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2"
            >
              <Video className="h-4 w-4" /> Go live
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Radio className="h-6 w-6 text-red-500" /> Live now
        </h1>

        {isLoading && <p className="mt-6 text-gray-500">Loading…</p>}
        {isError && (
          <p className="mt-6 text-red-600">
            Could not load streams.{" "}
            <button onClick={() => refetch()} className="underline">Try again</button>
          </p>
        )}
        {streams?.length === 0 && (
          <p className="mt-6 text-gray-500">Nobody is live right now. This list refreshes on its own.</p>
        )}

        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {streams?.map((s) => (
            <Link
              key={s.id}
              to={`/live/${s.id}`}
              className="bg-white rounded-xl border border-gray-200 hover:border-indigo-400 hover:shadow-sm transition p-4 block"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> LIVE
              </span>
              <h2 className="mt-2 font-semibold text-gray-900 truncate">{s.title}</h2>
              <p className="text-sm text-gray-600 truncate">
                {s.creator.stage_name || s.creator.username}
                {s.category ? ` · ${s.category}` : ""}
              </p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
