export interface SourcePlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  mute(): void;
  unMute(): void;
  setVolume(percent: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  getVideoLoadedFraction(): number;
  destroy(): void;
}

interface Options {
  videoId: string;
  width: string;
  height: string;
  playerVars: { playsinline: number; start: number };
  events: {
    onReady(): void;
    onStateChange(event: { data: number }): void;
    onAutoplayBlocked(): void;
    onError(): void;
  };
}
interface YouTube { Player: new (element: HTMLElement, options: Options) => SourcePlayer }
const host = window as Window & { YT?: YouTube; onYouTubeIframeAPIReady?: () => void };
let pending: Promise<YouTube> | undefined;

export function youtube(): Promise<YouTube> {
  if (host.YT?.Player) return Promise.resolve(host.YT);
  return pending ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      pending = undefined;
      script.remove();
      reject(new Error("YouTube player could not load"));
    };
    host.onYouTubeIframeAPIReady = () => resolve(host.YT!);
    document.head.appendChild(script);
  });
}
