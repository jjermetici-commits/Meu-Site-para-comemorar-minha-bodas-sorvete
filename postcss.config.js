import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Music, Pause, Play } from "lucide-react";
import { PLAYLIST } from "../data/content";

/**
 * Tocador de música de fundo. Recebe `musicStarted` (vindo do App).
 * Quando vira true, renderiza um iframe oculto do YouTube com autoplay
 * + loop, tocando a música definida em PLAYLIST.videoId.
 *
 * Também mostra um controle flutuante no canto inferior direito pra
 * pausar/voltar a tocar a qualquer momento.
 */
export default function BackgroundMusic({ musicStarted }) {
  const iframeRef = useRef(null);
  const [playing, setPlaying] = useState(true);

  // Quando o iframe é montado pela primeira vez (musicStarted = true),
  // ele já vem com autoplay=1. O estado começa como playing=true.
  useEffect(() => {
    if (musicStarted) setPlaying(true);
  }, [musicStarted]);

  const sendCommand = (func) => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*"
    );
  };

  const toggle = () => {
    if (!musicStarted) return;
    if (playing) {
      sendCommand("pauseVideo");
      setPlaying(false);
    } else {
      sendCommand("playVideo");
      setPlaying(true);
    }
  };

  // Build YouTube embed URL with autoplay + loop
  const src = `https://www.youtube.com/embed/${PLAYLIST.videoId}?autoplay=1&loop=1&playlist=${PLAYLIST.videoId}&controls=0&modestbranding=1&enablejsapi=1&playsinline=1`;

  return (
    <>
      {/* Hidden iframe — only renders after welcome gate is dismissed */}
      {musicStarted && (
        <div
          aria-hidden
          style={{
            position: "fixed",
            width: 1,
            height: 1,
            left: -9999,
            top: -9999,
            opacity: 0,
            pointerEvents: "none",
          }}
        >
          <iframe
            ref={iframeRef}
            title="background-music"
            src={src}
            width="1"
            height="1"
            frameBorder="0"
            allow="autoplay; encrypted-media"
          />
        </div>
      )}

      {/* Floating control button */}
      <AnimatePresence>
        {musicStarted && (
          <motion.button
            type="button"
            onClick={toggle}
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="fixed bottom-6 left-6 z-[150] inline-flex items-center gap-2 pl-3 pr-4 py-2.5 rounded-full bg-white/85 backdrop-blur-md border border-purple-100 shadow-[0_10px_30px_rgba(147,51,234,0.2)] text-purple-800 font-semibold text-xs"
            data-testid="music-toggle"
            aria-label={playing ? "Pausar música" : "Tocar música"}
          >
            <span
              className={`h-7 w-7 rounded-full flex items-center justify-center text-white ${
                playing ? "bg-purple-600" : "bg-purple-400"
              }`}
            >
              {playing ? <Pause size={13} fill="white" /> : <Play size={13} fill="white" />}
            </span>
            <span className="flex flex-col items-start leading-tight">
              <span className="text-[9px] uppercase tracking-wider text-purple-500/70 font-bold">
                <Music size={9} className="inline mr-1" />
                {playing ? "tocando" : "pausado"}
              </span>
              <span className="truncate max-w-[140px]">{PLAYLIST.songName}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
