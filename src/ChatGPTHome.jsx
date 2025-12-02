// import { useEffect, useRef, useState } from "react";
// import {
//     Code2,
//     Settings,
//     MessageSquare,
//     Languages,
//     Volume2,
//     ScanText,
//     Globe2,
// } from "lucide-react";
// import Draggable from "react-draggable";
// import ChatBox from "./ChatBox";
// import AvatarPlayer from "./components/AvatarPlayer";

// const cn = (...cls) => cls.filter(Boolean).join(" ");
// const Separator = () => <div className="h-px w-full bg-zinc-200" />;
// const ScrollArea = ({ children, className = "" }) => (
//     <div className={cn("overflow-auto", className)}>{children}</div>
// );

// const SidebarItem = ({ icon: Icon, label, active = false, onClick }) => (
//     <button
//         type="button"
//         onClick={onClick}
//         className={cn(
//             "flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm transition",
//             "hover:bg-zinc-100 dark:hover:bg-zinc-800",
//             active && "bg-zinc-100 dark:bg-zinc-800 font-medium"
//         )}
//     >
//         <Icon className="h-4 w-4" />
//         <span className="truncate">{label}</span>
//     </button>
// );

// const SidebarSection = ({ title, children }) => (
//     <div className="space-y-1">
//         {title ? (
//             <div className="px-3 text-[11px] uppercase tracking-wider text-zinc-500 mt-3">
//                 {title}
//             </div>
//         ) : null}
//         {children}
//     </div>
// );

// const TopNav = ({ onMenu }) => (
//     <div className="flex items-center justify-between px-4 border-b bg-white">
//         <div className="flex items-center gap-2 text-sm text-zinc-600">
//             <button
//                 onClick={onMenu}
//                 className="lg:hidden mr-2 p-1.5 rounded-lg hover:bg-zinc-100"
//             >
//                 <svg width="22" height="22" viewBox="0 0 24 24">
//                     <path
//                         d="M3 6h18M3 12h18M3 18h18"
//                         stroke="currentColor"
//                         strokeWidth="2"
//                         strokeLinecap="round"
//                     />
//                 </svg>
//             </button>
//         </div>
//     </div>
// );

// export default function ChatGPTHome() {
//     const [open, setOpen] = useState(false);
//     const [selectedKey, setSelectedKey] = useState("Conversation_Maori");

//     // 是否展示 Avatar 悬浮窗
//     const [showAvatar, setShowAvatar] = useState(false);

//     // Draggable nodeRef，避免使用 findDOMNode
//     const avatarNodeRef = useRef(null);

//     // ✅ 新增：保存后端返回的视频地址 & 播放触发 token
//     const [avatarVideoUrl, setAvatarVideoUrl] = useState(null);
//     const [avatarPlayToken, setAvatarPlayToken] = useState(0);

//     // ✅ 新增：提供给 ChatBox 的回调
//     const handleAvatarVideoReady = (videoUrl) => {
//         if (!videoUrl) return;
//         setAvatarVideoUrl(videoUrl);
//         setAvatarPlayToken((t) => t + 1); // 每次 +1，驱动 AvatarPlayer 重新播放
//     };

//     // 当前是否桌面（避免 SSR 报错做个判断）
//     const [isDesktopSidebar, setIsDesktopSidebar] = useState(
//         typeof window !== "undefined" ? window.innerWidth >= 1024 : true
//     );

//     useEffect(() => {
//         const onResize = () => {
//             setIsDesktopSidebar(window.innerWidth >= 1024);
//         };
//         window.addEventListener("resize", onResize);
//         return () => window.removeEventListener("resize", onResize);
//     }, []);

//     // 抽屉状态 + ESC 关闭
//     useEffect(() => {
//         document.body.classList.toggle("overflow-hidden", open);
//         const onKey = (e) => e.key === "Escape" && setOpen(false);
//         window.addEventListener("keydown", onKey);
//         return () => {
//             document.body.classList.remove("overflow-hidden");
//             window.removeEventListener("keydown", onKey);
//         };
//     }, [open]);

//     const choose = (key, closeDrawer = false) => {
//         setSelectedKey(key);
//         // 切换模块时关闭 Avatar（如果不想自动关，可以删掉这一行）
//         setShowAvatar(false);
//         if (closeDrawer) setOpen(false);
//     };

//     // 只有在会话模式下才允许显示 Avatar 按钮
//     const isConversationMode =
//         selectedKey === "Conversation_Maori";

//     return (
//         <div className="h-full w-screen grid grid-cols-1 lg:grid-cols-[260px_1fr] bg-white text-zinc-900">
//             {/* ====== 桌面侧边栏 ====== */}
//             <aside className="hidden lg:flex border-r h-full flex-col">
//                 <div className="px-3 py-3 flex items-center justify-between text-sm font-medium">
//                     <span className="flex items-center gap-2">
//                         <Code2 className="h-4 w-4" /> SALP system v0.1
//                     </span>
//                     <button
//                         className="p-1.5 rounded-lg hover:bg-zinc-100"
//                         title="设置"
//                     >
//                         <Settings className="h-4 w-4 text-zinc-500" />
//                     </button>
//                 </div>
//                 <Separator />
//                 <ScrollArea className="flex-1 min-h-0">
//                     <div className="p-2 space-y-2">
//                         <SidebarSection title="Conversation">
//                             <SidebarItem
//                                 icon={MessageSquare}
//                                 label="Te Reo Māori"
//                                 active={selectedKey === "Conversation_Maori"}
//                                 onClick={() => choose("Conversation_Maori")}
//                             />
//                             <SidebarItem
//                                 icon={MessageSquare}
//                                 label="English"
//                                 active={selectedKey === "Conversation_English"}
//                                 onClick={() => choose("Conversation_English")}
//                             />
//                         </SidebarSection>

//                         <SidebarSection title="speech recognition">
//                             <SidebarItem
//                                 icon={ScanText}
//                                 label="Te Reo Māori"
//                                 active={selectedKey === "ASR_Maori"}
//                                 onClick={() => choose("ASR_Maori")}
//                             />
//                             <SidebarItem
//                                 icon={ScanText}
//                                 label="English"
//                                 active={selectedKey === "ASR_English"}
//                                 onClick={() => choose("ASR_English")}
//                             />
//                         </SidebarSection>

//                         <SidebarSection title="text to speech">
//                             <SidebarItem
//                                 icon={Volume2}
//                                 label="Te Reo Māori"
//                                 active={selectedKey === "TTS_Maori"}
//                                 onClick={() => choose("TTS_Maori")}
//                             />
//                             <SidebarItem
//                                 icon={Volume2}
//                                 label="English"
//                                 active={selectedKey === "TTS_English"}
//                                 onClick={() => choose("TTS_English")}
//                             />
//                         </SidebarSection>

//                         <SidebarSection title="Translation">
//                             <SidebarItem
//                                 icon={Languages}
//                                 label="Te Reo Māori"
//                                 active={selectedKey === "MNT_Maori"}
//                                 onClick={() => choose("MNT_Maori")}
//                             />
//                             <SidebarItem
//                                 icon={Languages}
//                                 label="English"
//                                 active={selectedKey === "MNT_English"}
//                                 onClick={() => choose("MNT_English")}
//                             />
//                         </SidebarSection>

//                         {/* Tools 区：只有在 Conversation 模式下才显示 Avatar 按钮 */}
//                         {isConversationMode && (
//                             <SidebarSection title="Avatar">
//                                 <SidebarItem
//                                     icon={Globe2}
//                                     label={
//                                         showAvatar
//                                             ? "Close Avatar"
//                                             : "Open Avatar"
//                                     }
//                                     active={showAvatar}
//                                     onClick={() =>
//                                         setShowAvatar((prev) => !prev)
//                                     }
//                                 />
//                             </SidebarSection>
//                         )}
//                     </div>
//                 </ScrollArea>

//                 <div className="p-3 border-t text-xs text-zinc-500">
//                     <div className="font-medium text-zinc-700">
//                         clei1@massey.ac.nz
//                     </div>
//                     <div>Administrator</div>
//                 </div>
//             </aside>

//             {/* ====== 移动端抽屉侧边栏 ====== */}
//             <div
//                 className={`lg:hidden fixed inset-0 z-40 ${open ? "" : "pointer-events-none"
//                     }`}
//                 aria-hidden={!open}
//             >
//                 <div
//                     className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"
//                         }`}
//                     onClick={() => setOpen(false)}
//                 />
//                 <div
//                     className={cn(
//                         "absolute left-0 top-0 h-full w-[82%] max-w-[300px] bg-white border-r shadow-xl transition-transform duration-300",
//                         open ? "translate-x-0" : "-translate-x-full"
//                     )}
//                     role="dialog"
//                     aria-label="侧边栏"
//                     tabIndex={-1}
//                 >
//                     <div className="px-3 py-3 flex items-center justify-between text-sm font-medium border-b">
//                         <span className="flex items-center gap-2">
//                             <Code2 className="h-4 w-4" /> SALP system v0.1
//                         </span>
//                         <button
//                             onClick={() => setOpen(false)}
//                             className="p-1.5 rounded-lg hover:bg-zinc-100"
//                         >
//                             <svg width="22" height="22" viewBox="0 0 24 24">
//                                 <path
//                                     d="M6 6l12 12M18 6L6 18"
//                                     stroke="currentColor"
//                                     strokeWidth="2"
//                                     strokeLinecap="round"
//                                 />
//                             </svg>
//                         </button>
//                     </div>

//                     <div className="h-[calc(100%-48px)] overflow-auto">
//                         <div className="p-2 space-y-2">
//                             <SidebarSection title="Conversation">
//                                 <SidebarItem
//                                     icon={MessageSquare}
//                                     label="Te Reo Māori"
//                                     active={
//                                         selectedKey === "Conversation_Maori"
//                                     }
//                                     onClick={() =>
//                                         choose("Conversation_Maori", true)
//                                     }
//                                 />
//                                 <SidebarItem
//                                     icon={MessageSquare}
//                                     label="English"
//                                     active={
//                                         selectedKey === "Conversation_English"
//                                     }
//                                     onClick={() =>
//                                         choose("Conversation_English", true)
//                                     }
//                                 />
//                             </SidebarSection>

//                             <SidebarSection title="Speech recognition">
//                                 <SidebarItem
//                                     icon={ScanText}
//                                     label="Te Reo Māori"
//                                     active={selectedKey === "ASR_Maori"}
//                                     onClick={() =>
//                                         choose("ASR_Maori", true)
//                                     }
//                                 />
//                                 <SidebarItem
//                                     icon={ScanText}
//                                     label="English"
//                                     active={selectedKey === "ASR_English"}
//                                     onClick={() =>
//                                         choose("ASR_English", true)
//                                     }
//                                 />
//                             </SidebarSection>

//                             <SidebarSection title="text to speech">
//                                 <SidebarItem
//                                     icon={Volume2}
//                                     label="Te Reo Māori"
//                                     active={selectedKey === "TTS_Maori"}
//                                     onClick={() =>
//                                         choose("TTS_Maori", true)
//                                     }
//                                 />
//                                 <SidebarItem
//                                     icon={Volume2}
//                                     label="English"
//                                     active={selectedKey === "TTS_English"}
//                                     onClick={() =>
//                                         choose("TTS_English", true)
//                                     }
//                                 />
//                             </SidebarSection>

//                             <SidebarSection title="Translation">
//                                 <SidebarItem
//                                     icon={Languages}
//                                     label="Te Reo Māori"
//                                     active={selectedKey === "MNT_Maori"}
//                                     onClick={() =>
//                                         choose("MNT_Maori", true)
//                                     }
//                                 />
//                                 <SidebarItem
//                                     icon={Languages}
//                                     label="English"
//                                     active={selectedKey === "MNT_English"}
//                                     onClick={() =>
//                                         choose("MNT_English", true)
//                                     }
//                                 />
//                             </SidebarSection>

//                             {/* 移动端 Tools：同样只在 Conversation 模式下显示 */}
//                             {isConversationMode && (
//                                 <SidebarSection title="Tools">
//                                     <SidebarItem
//                                         icon={Globe2}
//                                         label={
//                                             showAvatar
//                                                 ? "Close Avatar"
//                                                 : "Open Avatar"
//                                         }
//                                         active={showAvatar}
//                                         onClick={() => {
//                                             setShowAvatar((prev) => !prev);
//                                             setOpen(false);
//                                         }}
//                                     />
//                                 </SidebarSection>
//                             )}
//                         </div>

//                         <div className="p-3 border-t text-xs text-zinc-500">
//                             <div className="font-medium text-zinc-700">
//                                 clei1@massey.ac.nz
//                             </div>
//                             <div>Administrator</div>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* ====== 主内容区：始终是 ChatBox ====== */}
//             <main className="flex flex-col h-full overflow-hidden">
//                 <TopNav onMenu={() => setOpen(true)} />
//                 <div className="flex flex-col flex-1 min-h-0">
//                     <div className="flex-1 min-h-0">
//                         <ChatBox
//                             isDesktopSidebar={isDesktopSidebar}
//                             selectedKey={selectedKey}
//                             // ✅ 把回调传给 ChatBox
//                             showAvatar={showAvatar}
//                             onAvatarVideoReady={handleAvatarVideoReady}
//                         />
//                     </div>
//                 </div>
//             </main>

//             {/* ====== Avatar 可拖动悬浮窗（nodeRef 模式） ====== */}
//             {showAvatar && (
//                 <Draggable handle=".avatar-drag-handle" nodeRef={avatarNodeRef}>
//                     <div
//                         ref={avatarNodeRef}
//                         className="fixed z-40 bottom-4 right-4 bg-white shadow-2xl border rounded-2xl overflow-hidden"
//                         style={{
//                             width: "480px",
//                             height: "360px",
//                             cursor: "default",
//                         }}
//                     >
//                         {/* 顶部栏（拖动区域） */}
//                         <div className="avatar-drag-handle flex items-center justify-between px-3 py-2 bg-zinc-100 border-b cursor-move select-none">
//                             <div className="flex items-center gap-2 text-sm font-medium">
//                                 <Globe2 className="h-4 w-4" />
//                                 <span>Digital Avatar</span>
//                             </div>
//                             <button
//                                 onClick={() => setShowAvatar(false)}
//                                 className="p-1.5 rounded-lg hover:bg-zinc-200"
//                             >
//                                 <svg
//                                     width="18"
//                                     height="18"
//                                     viewBox="0 0 24 24"
//                                 >
//                                     <path
//                                         d="M6 6l12 12M18 6L6 18"
//                                         stroke="currentColor"
//                                         strokeWidth="2"
//                                         strokeLinecap="round"
//                                     />
//                                 </svg>
//                             </button>
//                         </div>

//                         {/* 内容区：AvatarPlayer */}
//                         <div className="w-full h-[calc(100%-40px)]">
//                             <AvatarPlayer
//                                 videoUrl={avatarVideoUrl}
//                                 playToken={avatarPlayToken} />
//                         </div>
//                     </div>
//                 </Draggable>
//             )}
//         </div>
//     );
// }






import { useEffect, useRef, useState } from "react";
import {
  Code2,
  Settings,
  MessageSquare,
  Languages,
  Volume2,
  ScanText,
  Globe2,
  CircleUser,
  SquareUserRound,
} from "lucide-react";
import Draggable from "react-draggable";
import ChatBox from "./ChatBox";
import AvatarPlayer from "./components/AvatarPlayer";
import LamAvatarPlayer from "./components/LamAvatarPlayer";

const cn = (...cls) => cls.filter(Boolean).join(" ");
const Separator = () => <div className="h-px w-full bg-zinc-200" />;
const ScrollArea = ({ children, className = "" }) => (
  <div className={cn("overflow-auto", className)}>{children}</div>
);

const SidebarItem = ({ icon: Icon, label, active = false, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm transition",
      "hover:bg-zinc-100 dark:hover:bg-zinc-800",
      active && "bg-zinc-100 dark:bg-zinc-800 font-medium"
    )}
  >
    <Icon className="h-4 w-4" />
    <span className="truncate">{label}</span>
  </button>
);

const SidebarSection = ({ title, children }) => (
  <div className="space-y-1">
    {title ? (
      <div className="px-3 text-[11px] uppercase tracking-wider text-zinc-500 mt-3">
        {title}
      </div>
    ) : null}
    {children}
  </div>
);

const TopNav = ({ onMenu }) => (
  <div className="flex items-center justify-between px-4 border-b bg-white">
    <div className="flex items-center gap-2 text-sm text-zinc-600">
      <button
        onClick={onMenu}
        className="lg:hidden mr-2 p-1.5 rounded-lg hover:bg-zinc-100"
      >
        <svg width="22" height="22" viewBox="0 0 24 24">
          <path
            d="M3 6h18M3 12h18M3 18h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  </div>
);

export default function ChatGPTHome() {
  const [open, setOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState("Conversation_Maori");

  // 悬浮窗状态：视频 Avatar & LAM Avatar（互斥）
  const [showAvatar, setShowAvatar] = useState(false);
  const [showLamAvatar, setShowLamAvatar] = useState(false);

  // Draggable nodeRef
  const avatarNodeRef = useRef(null);
  const lamAvatarNodeRef = useRef(null);

  // 视频数字人：视频地址 & 播放触发 token
  const [avatarVideoUrl, setAvatarVideoUrl] = useState(null);
  const [avatarPlayToken, setAvatarPlayToken] = useState(0);

  const handleAvatarVideoReady = (videoUrl) => {
    if (!videoUrl) return;
    setAvatarVideoUrl(videoUrl);
    setAvatarPlayToken((t) => t + 1);
  };

  // lam数字人：音频地址 & 表情json文件
  const [avatarAudioUrl, setAvatarAudioUrl] = useState(null);
  const [avatarJsonUrl, setAvatarJsonUrl] = useState(null);

  const handleAvatarLamReady = (AudioUrl,JsonUrl) => {
    if (!AudioUrl) return;
    setAvatarAudioUrl(AudioUrl);
    setAvatarJsonUrl(JsonUrl);
    
  };

  // 是否桌面侧边栏
  const [isDesktopSidebar, setIsDesktopSidebar] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onResize = () => {
      setIsDesktopSidebar(window.innerWidth >= 1024);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // 抽屉 + ESC
  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("overflow-hidden");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (key, closeDrawer = false) => {
    setSelectedKey(key);
    // 切换模块时关闭两个 Avatar
    setShowAvatar(false);
    setShowLamAvatar(false);
    if (closeDrawer) setOpen(false);
  };

  const isConversationMode = selectedKey === "Conversation_Maori";

  return (
    <div className="h-full w-screen grid grid-cols-1 lg:grid-cols-[260px_1fr] bg-white text-zinc-900">
      {/* ===== 桌面侧边栏 ===== */}
      <aside className="hidden lg:flex border-r h-full flex-col">
        <div className="px-3 py-3 flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-2">
            <Code2 className="h-4 w-4" /> SALP system v0.1
          </span>
          <button
            className="p-1.5 rounded-lg hover:bg-zinc-100"
            title="设置"
          >
            <Settings className="h-4 w-4 text-zinc-500" />
          </button>
        </div>
        <Separator />
        <ScrollArea className="flex-1 min-h-0">
          <div className="p-2 space-y-2">
            <SidebarSection title="Conversation">
              <SidebarItem
                icon={MessageSquare}
                label="Te Reo Māori"
                active={selectedKey === "Conversation_Maori"}
                onClick={() => choose("Conversation_Maori")}
              />
              <SidebarItem
                icon={MessageSquare}
                label="English"
                active={selectedKey === "Conversation_English"}
                onClick={() => choose("Conversation_English")}
              />
            </SidebarSection>

            <SidebarSection title="speech recognition">
              <SidebarItem
                icon={ScanText}
                label="Te Reo Māori"
                active={selectedKey === "ASR_Maori"}
                onClick={() => choose("ASR_Maori")}
              />
              <SidebarItem
                icon={ScanText}
                label="English"
                active={selectedKey === "ASR_English"}
                onClick={() => choose("ASR_English")}
              />
            </SidebarSection>

            <SidebarSection title="text to speech">
              <SidebarItem
                icon={Volume2}
                label="Te Reo Māori"
                active={selectedKey === "TTS_Maori"}
                onClick={() => choose("TTS_Maori")}
              />
              <SidebarItem
                icon={Volume2}
                label="English"
                active={selectedKey === "TTS_English"}
                onClick={() => choose("TTS_English")}
              />
            </SidebarSection>

            <SidebarSection title="Translation">
              <SidebarItem
                icon={Languages}
                label="Te Reo Māori"
                active={selectedKey === "MNT_Maori"}
                onClick={() => choose("MNT_Maori")}
              />
              <SidebarItem
                icon={Languages}
                label="English"
                active={selectedKey === "MNT_English"}
                onClick={() => choose("MNT_English")}
              />
            </SidebarSection>

            {/* Avatar 区：会话模式下显示，互斥切换 */}
            {isConversationMode && (
              <SidebarSection title="Avatar">
                {/* 视频数字人 */}
                <SidebarItem
                  icon={CircleUser}
                  label={
                    showAvatar ? "Close Lite Avatar" : "Open Lite Avatar"
                  }
                  active={showAvatar}
                  onClick={() => {
                    setShowAvatar((prev) => {
                      const next = !prev;
                      if (next) setShowLamAvatar(false); // 打开视频时关闭 LAM
                      return next;
                    });
                  }}
                />
                {/* LAM 数字人 */}
                <SidebarItem
                  icon={SquareUserRound}
                  label={showLamAvatar ? "Close LAM Avatar" : "Open LAM Avatar"}
                  active={showLamAvatar}
                  onClick={() => {
                    setShowLamAvatar((prev) => {
                      const next = !prev;
                      if (next) setShowAvatar(false); // 打开 LAM 时关闭视频
                      return next;
                    });
                  }}
                />
              </SidebarSection>
            )}
          </div>
        </ScrollArea>

        <div className="p-3 border-t text-xs text-zinc-500">
          <div className="font-medium text-zinc-700">clei1@massey.ac.nz</div>
          <div>Administrator</div>
        </div>
      </aside>

      {/* ===== 移动端抽屉侧边栏 ===== */}
      <div
        className={`lg:hidden fixed inset-0 z-40 ${
          open ? "" : "pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[82%] max-w-[300px] bg-white border-r shadow-xl transition-transform duration-300",
            open ? "translate-x-0" : "-translate-x-full"
          )}
          role="dialog"
          aria-label="侧边栏"
          tabIndex={-1}
        >
          <div className="px-3 py-3 flex items-center justify-between text-sm font-medium border-b">
            <span className="flex items-center gap-2">
              <Code2 className="h-4 w-4" /> SALP system v0.1
            </span>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-zinc-100"
            >
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="h-[calc(100%-48px)] overflow-auto">
            <div className="p-2 space-y-2">
              <SidebarSection title="Conversation">
                <SidebarItem
                  icon={MessageSquare}
                  label="Te Reo Māori"
                  active={selectedKey === "Conversation_Maori"}
                  onClick={() => choose("Conversation_Maori", true)}
                />
                <SidebarItem
                  icon={MessageSquare}
                  label="English"
                  active={selectedKey === "Conversation_English"}
                  onClick={() => choose("Conversation_English", true)}
                />
              </SidebarSection>

              <SidebarSection title="Speech recognition">
                <SidebarItem
                  icon={ScanText}
                  label="Te Reo Māori"
                  active={selectedKey === "ASR_Maori"}
                  onClick={() => choose("ASR_Maori", true)}
                />
                <SidebarItem
                  icon={ScanText}
                  label="English"
                  active={selectedKey === "ASR_English"}
                  onClick={() => choose("ASR_English", true)}
                />
              </SidebarSection>

              <SidebarSection title="text to speech">
                <SidebarItem
                  icon={Volume2}
                  label="Te Reo Māori"
                  active={selectedKey === "TTS_Maori"}
                  onClick={() => choose("TTS_Maori", true)}
                />
                <SidebarItem
                  icon={Volume2}
                  label="English"
                  active={selectedKey === "TTS_English"}
                  onClick={() => choose("TTS_English", true)}
                />
              </SidebarSection>

              <SidebarSection title="Translation">
                <SidebarItem
                  icon={Languages}
                  label="Te Reo Māori"
                  active={selectedKey === "MNT_Maori"}
                  onClick={() => choose("MNT_Maori", true)}
                />
                <SidebarItem
                  icon={Languages}
                  label="English"
                  active={selectedKey === "MNT_English"}
                  onClick={() => choose("MNT_English", true)}
                />
              </SidebarSection>

              {/* 移动端 Avatar 按钮，同样互斥 */}
              {isConversationMode && (
                <SidebarSection title="Tools">
                  <SidebarItem
                    icon={CircleUser}
                    label={
                      showAvatar ? "Close Lite Avatar" : "Open Lite Avatar"
                    }
                    active={showAvatar}
                    onClick={() => {
                      setShowAvatar((prev) => {
                        const next = !prev;
                        if (next) setShowLamAvatar(false);
                        return next;
                      });
                      setOpen(false);
                    }}
                  />
                  <SidebarItem
                    icon={SquareUserRound}
                    label={
                      showLamAvatar ? "Close LAM Avatar" : "Open LAM Avatar"
                    }
                    active={showLamAvatar}
                    onClick={() => {
                      setShowLamAvatar((prev) => {
                        const next = !prev;
                        if (next) setShowAvatar(false);
                        return next;
                      });
                      setOpen(false);
                    }}
                  />
                </SidebarSection>
              )}
            </div>

            <div className="p-3 border-t text-xs text-zinc-500">
              <div className="font-medium text-zinc-700">
                clei1@massey.ac.nz
              </div>
              <div>Administrator</div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 主内容区（ChatBox） ===== */}
      <main className="flex flex-col h-full overflow-hidden">
        <TopNav onMenu={() => setOpen(true)} />
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0">
            <ChatBox
              isDesktopSidebar={isDesktopSidebar}
              selectedKey={selectedKey}
              showAvatar={showAvatar}
              showLamAvatar={showLamAvatar}
              onAvatarVideoReady={handleAvatarVideoReady}
              onAvatatLamReady={handleAvatarLamReady}
            />
          </div>
        </div>
      </main>

      {/* ===== 视频 Avatar 悬浮窗 ===== */}
      {showAvatar && (
        <Draggable handle=".avatar-drag-handle" nodeRef={avatarNodeRef}>
          <div
            ref={avatarNodeRef}
            className="fixed z-40 bottom-4 right-4 bg-white shadow-2xl border rounded-2xl overflow-hidden"
            style={{
              width: "480px",
              height: "360px",
              cursor: "default",
            }}
          >
            <div className="avatar-drag-handle flex items-center justify-between px-3 py-2 bg-zinc-100 border-b cursor-move select-none">
              <div className="flex items-center gap-2 text-sm font-medium">
                <CircleUser className="h-4 w-4" />
                <span>Lite Avatar</span>
              </div>
              <button
                onClick={() => setShowAvatar(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-200"
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="w-full h-[calc(100%-40px)]">
              <AvatarPlayer
                videoUrl={avatarVideoUrl}
                playToken={avatarPlayToken}
              />
            </div>
          </div>
        </Draggable>
      )}

      {/* ===== LAM Avatar 悬浮窗 ===== */}
      {showLamAvatar && (
        <Draggable
          handle=".lam-avatar-drag-handle"
          nodeRef={lamAvatarNodeRef}
        >
          <div
            ref={lamAvatarNodeRef}
            className="fixed z-40 bottom-4 right-4 bg-white shadow-2xl border rounded-2xl overflow-hidden"
            style={{
              width: "480px",
              height: "360px",
              cursor: "default",
            }}
          >
            <div className="lam-avatar-drag-handle flex items-center justify-between px-3 py-2 bg-zinc-100 border-b cursor-move select-none">
              <div className="flex items-center gap-2 text-sm font-medium">
                <SquareUserRound className="h-4 w-4" />
                <span>LAM Avatar</span>
              </div>
              <button
                onClick={() => setShowLamAvatar(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-200"
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="w-full h-[calc(100%-40px)]">
              <LamAvatarPlayer 
              avatarAudioUrl={avatarAudioUrl}
              avatarJsonUrl={avatarJsonUrl}
              />
            </div>
          </div>
        </Draggable>
      )}
    </div>
  );
}

