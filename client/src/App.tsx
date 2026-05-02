import { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import BoardPage from "./pages/BoardPage";
import ControlPage from "./pages/ControlPage";

function HomePage() {
  const [roomName, setRoomName] = useState("");
  const navigate = useNavigate();

  const createRoom = () => {
    const roomId =
      roomName.trim().toLowerCase().replace(/\s+/g, "-") ||
      `room-${Date.now()}`;
    navigate(`/control/${roomId}`);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950 text-slate-200">
      <div className="max-w-lg w-full px-6">
        {/* 標題區 */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            即時同步教學工具
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">教學看板</h1>
          <p className="text-slate-400 text-base leading-relaxed">
            邊講課邊按快捷鍵，AI 從你的語音擷取重點，
            <br />
            即時同步到學員的看板上。
          </p>
        </div>

        {/* 建立房間 */}
        <div className="space-y-3 mb-12">
          <label
            htmlFor="room-input"
            className="text-xs font-medium text-slate-500 uppercase tracking-wider"
          >
            課程名稱
          </label>
          <div className="flex gap-2">
            <input
              id="room-input"
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="例如：React 入門"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-colors"
              onKeyDown={(e) => e.key === "Enter" && createRoom()}
            />
            <button
              onClick={createRoom}
              className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap"
            >
              開始上課
            </button>
          </div>
        </div>

        {/* 運作流程 */}
        <div className="relative pl-6 border-l border-slate-800 space-y-5 text-sm">
          <div>
            <div
              className="absolute -left-[5px] w-2.5 h-2.5 rounded-full bg-indigo-500"
              style={{ marginTop: "4px" }}
            />
            <p className="text-slate-300 font-medium">你講課，瀏覽器收音</p>
            <p className="text-slate-500 text-xs mt-0.5">
              Web Speech API 即時將語音轉成文字
            </p>
          </div>
          <div>
            <div
              className="absolute -left-[5px] w-2.5 h-2.5 rounded-full bg-indigo-400"
              style={{ marginTop: "4px" }}
            />
            <p className="text-slate-300 font-medium">
              按下快捷鍵，AI 擷取重點
            </p>
            <p className="text-slate-500 text-xs mt-0.5">
              Gemini 把逐字稿濃縮成一張教學卡片
            </p>
          </div>
          <div>
            <div
              className="absolute -left-[5px] w-2.5 h-2.5 rounded-full bg-indigo-300"
              style={{ marginTop: "4px" }}
            />
            <p className="text-slate-300 font-medium">卡片即時推送到學員看板</p>
            <p className="text-slate-500 text-xs mt-0.5">
              WebSocket 同步，學員不用重新整理
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/room/:roomId" element={<BoardPage />} />
      <Route path="/control/:roomId" element={<ControlPage />} />
    </Routes>
  );
}
