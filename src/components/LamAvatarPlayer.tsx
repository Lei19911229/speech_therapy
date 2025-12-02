import newBsData from "../assets/lam/test_expression_1s.json"
import newBsData2 from "../assets/lam/bsData.json"
import audioUrl from '../assets/lam/test_audio.wav?url'

import { useEffect, useRef } from "react";
import { GaussianAvatar } from "./gaussianAvatar";

// 如果是固定的本地资源，可以像以前一样 import url
import assetPath from "../assets/lam/arkit/arkitWithBSDataWihNoBsData.zip?url";

type LamAvatarPlayerProps = {
  avatarAudioUrl?: string | null; // 后端返回的音频 blob url 或 http url
  avatarJsonUrl?: string | null;  // 后端返回的 json blob url 或 http url
};

export default function LamAvatarPlayer({
  avatarAudioUrl,
  avatarJsonUrl,
}: LamAvatarPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const avatarRef = useRef<GaussianAvatar | null>(null);

  // 1️⃣ 只在挂载时创建 GaussianAvatar 实例
  useEffect(() => {
    const div = containerRef.current;
    if (!div) return;

    const gaussianAvatar = new GaussianAvatar(div, assetPath);
    gaussianAvatar.idle(); // 初始状态先 idle

    avatarRef.current = gaussianAvatar;

    console.log("initializing");
    

    return () => {
      // 如果 GaussianAvatar 里有销毁方法，可以在这里调用
      // gaussianAvatar.dispose?.();
      avatarRef.current = null;
    };
  }, []);

  // 2️⃣ 当 avatarAudioUrl / avatarJsonUrl 变化时，用最新的值 start
  useEffect(() => {
    const avatar = avatarRef.current;

    console.log("changing");


    if (!avatar) return;

    // 没有音频就不播放
    if (!avatarAudioUrl) return;

    // 这里保持和你之前的调用方式一致：
    // gaussianAvatar.start(bsData, audioUrl);
    // 如果没有 json，就传 null；如果 json 是 url，就在 GaussianAvatar 内部自己 fetch
    avatar.start(avatarJsonUrl ?? null, avatarAudioUrl);
  }, [avatarAudioUrl, avatarJsonUrl]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        background: "#000",
      }}
    />
  );
}

