"use client";

import { useMemo } from "react";

const COLORS = [
  "#5b6cff",
  "#ff5d8f",
  "#ffd23f",
  "#2e9e5b",
  "#ff8c42",
  "#9b5de5",
];

// 80点以上のときに降らせる紙吹雪。CSS アニメーションのみで動作（依存ライブラリなし）。
export default function Confetti({ count = 80 }: { count?: number }) {
  // 初回レンダリングで位置・色・速度を固定する（疑似ランダム）
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 97.13) % 100, // 横位置を散らす
        delay: ((i * 53) % 100) / 50, // 0〜2秒
        duration: 2.6 + (((i * 31) % 100) / 100) * 2.4, // 2.6〜5秒
        color: COLORS[i % COLORS.length],
        round: i % 3 === 0,
      })),
    [count],
  );

  return (
    <>
      {pieces.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            borderRadius: p.round ? "50%" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </>
  );
}
