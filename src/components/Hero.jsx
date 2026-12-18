"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { homeCovers } from "../data/covers";
import { profile } from "../data/profile";
import { useLanguage } from "./LanguageProvider";

const CARD_STEP = 360 / homeCovers.length;
const INITIAL_OFFSET = -CARD_STEP / 2;

export default function Hero() {
  const { language, t } = useLanguage();
  const fullName = profile.name;
  const [typedCount, setTypedCount] = useState(fullName.length);
  const [typingState, setTypingState] = useState("idle");
  const section = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    const heroNode = section.current;
    if (!heroNode) return;

    let inView = true;

    function syncPlayback() {
      const paused = document.hidden || !inView;
      heroNode.dataset.paused = paused ? "true" : "false";
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.05 },
    );

    observer.observe(heroNode);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedCount(fullName.length);
      setTypingState("done");
      return;
    }

    let timer = null;
    let index = 0;
    let cancelled = false;

    setTypedCount(0);
    setTypingState("typing");

    function step() {
      if (cancelled) return;
      index += 1;
      setTypedCount(index);

      if (index >= fullName.length) {
        setTypingState("done");
        return;
      }

      const justTyped = fullName[index - 1];
      const nextDelay = justTyped === " " ? 165 : 88;
      timer = window.setTimeout(step, nextDelay);
    }

    timer = window.setTimeout(step, 180);

    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [fullName]);

  function tiltWheel(event) {
    if (event.pointerType !== "mouse" || !stage.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - left) / width - 0.5;
    const ny = (event.clientY - top) / height - 0.5;
    stage.current.style.setProperty("--tilt-x", `${(-ny * 10).toFixed(2)}deg`);
    stage.current.style.setProperty("--tilt-z", `${(nx * 3).toFixed(2)}deg`);
  }

  function resetWheel() {
    if (!stage.current) return;
    stage.current.style.removeProperty("--tilt-x");
    stage.current.style.removeProperty("--tilt-z");
  }

  return (
    <section
      className="hero"
      ref={section}
      data-paused="false"
      onPointerMove={tiltWheel}
      onPointerLeave={resetWheel}
    >
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__aura" />
        <div className="hero__aura hero__aura--secondary" />
        <div className="hero__rings" />
        <div className="hero__floor" />
      </div>
      <div className="hero__art" aria-hidden="true">
        <div className="hero__stage" ref={stage}>
          <div className="hero__rotor">
            {homeCovers.map(({ src, width, height }, index) => (
              <div
                className="hero__card"
                key={src}
                style={{
                  "--card-angle": `${INITIAL_OFFSET + index * CARD_STEP}deg`,
                  "--card-index": index,
                  "--card-total": homeCovers.length,
                }}
              >
                <img
                  className="hero__tile"
                  src={src}
                  alt=""
                  width={width}
                  height={height}
                  decoding="async"
                />
                <span className="hero__holo" />
                <span className="hero__glint" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="hero__shade" aria-hidden="true" />
      <h1 className="hero__title" data-typing={typingState}>
        <span className="sr-only">{fullName}</span>
        <span className="hero__title-box" aria-hidden="true">
          <span className="hero__title-ghost">{fullName}</span>
          <span className="hero__title-live">
            {fullName.slice(0, typedCount)}
            {typingState !== "idle" && <span className="hero__caret" />}
          </span>
        </span>
      </h1>
      <div className="hero__copy">
        <p>{t.intro}</p>
        <div className="hero__links">
          <Link href="/work/">{t.explore} <span aria-hidden="true">↗</span></Link>
          <a href={profile.cv[language]} download>{t.download} <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  );
}
