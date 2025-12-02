// AvatarPlayer.jsx
import { useEffect, useRef, useState } from "react";

const BG_VIDEO = "/bg_video_copy.mp4";

export default function AvatarPlayer({ videoUrl, playToken }) {
  const videoRef = useRef(null);
  const [state, setState] = useState("IDLE"); // 仅用于调试/扩展

  // 初始化背景循环视频
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.src = BG_VIDEO;
    video.loop = true;
    video.muted = false; // 看需要
    video.play().catch(() => { });
  }, []);

  // 每当 playToken 变化时，尝试播放一次 segment 视频
  useEffect(() => {
    if (!videoUrl) return;
    if (!playToken) return; // 初始 0 时不播

    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;

    const playSegment = async () => {
      try {
        setState("PLAYING");

        // 暂停背景循环
        video.pause();
        video.loop = false;

        // 播放一次 segment
        video.src = videoUrl;

        await video.play();

        // 监听结束事件，结束后恢复背景
        const handleEnded = () => {
          if (cancelled) return;
          video.removeEventListener("ended", handleEnded);

          video.src = BG_VIDEO;
          video.loop = true;
          video.play().catch(() => { });
          setState("IDLE");
        };

        video.addEventListener("ended", handleEnded);
      } catch (e) {
        console.error("play segment error", e);
        // 出错也恢复背景
        video.src = BG_VIDEO;
        video.loop = true;
        video.play().catch(() => { });
        setState("IDLE");
      }
    };

    playSegment();

    return () => {
      cancelled = true;
    };
  }, [videoUrl, playToken]);

  // return (
  //     <video
  //         ref={videoRef}
  //         className="w-full h-full object-cover"
  //         // 控制栏看你要不要
  //         controls={false}
  //     />
  // );
  return (
    <div>
      <video
        ref={videoRef}
        style={{ width: 500, height: 500, background: "#000" }}
        playsInline
        controls={false}
        // 再加一层保险，保证初始能自动循环
        autoPlay
        loop
      />
      <button onClick={() => playSegment("Kia ora, this is a test")}>
        播放一次数字人
      </button>
    </div>
  );
}
