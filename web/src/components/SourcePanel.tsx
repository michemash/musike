import { useEffect, useRef } from "react";
import { selectCurrent, sourceEvents, usePlayer } from "../player/player";
import { youtube, type SourcePlayer } from "../player/source";

export function SourcePanel() {
  const track = usePlayer(selectCurrent);
  const request = usePlayer(s => s.sourceRequest);
  const container = useRef<HTMLDivElement>(null);
  const id = track?.id;

  useEffect(() => {
    if (!id || !request || request.id !== id || !container.current) return;
    const mount = document.createElement("div");
    container.current.appendChild(mount);
    let current = true;
    let player: SourcePlayer | undefined;
    let interval: ReturnType<typeof setInterval>;
    void youtube().then(api => {
      if (!current) return;
      player = new api.Player(mount, {
        videoId: id, width: "100%", height: "100%",
        playerVars: { playsinline: 1, start: Math.floor(request.start) },
        events: {
          onReady() {
            if (!current || !player) return;
            sourceEvents.ready(player, request);
            interval = setInterval(() => player && sourceEvents.progress(player), 500);
          },
          onStateChange({ data }) { if (current) sourceEvents.state(data, request); },
          onAutoplayBlocked() { if (current) sourceEvents.state(2, request); },
          onError() { if (current) sourceEvents.error(request); },
        },
      });
    }).catch(() => current && sourceEvents.error(request));
    return () => {
      current = false;
      clearInterval(interval);
      sourceEvents.detach(player);
      player?.destroy();
      mount.remove();
    };
  }, [id, request]);

  if (!track) return null;
  return <aside aria-label="Source video" className="order-first bg-surface-1 p-3 md:order-last md:w-[32vw] md:max-w-lg md:rounded-[20px]">
    <div ref={container} className="aspect-video min-h-[200px] w-full overflow-hidden rounded-lg bg-black" />
    <a className="mt-2 block truncate text-sm underline" href={`https://www.youtube.com/watch?v=${encodeURIComponent(track.id)}`} target="_blank" rel="noreferrer">Watch {track.title} on YouTube</a>
  </aside>;
}
