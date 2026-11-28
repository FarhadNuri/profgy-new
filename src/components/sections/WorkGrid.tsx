"use client";

import React, { useState, useEffect } from "react";
import clsx from "clsx";
import { workContent, type WorkItem } from "@/content/work";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getIsLiteMode, subscribeMotionBudget } from "@/lib/motionBudget";

export function WorkGrid() {
  const prefersReduced = useReducedMotion();
  const [isLite, setIsLite] = useState(false);
  const [activeTouchCard, setActiveTouchCard] = useState<string | null>(null);

  // Active slide index for Carousel shuffling
  const [activeSlide, setActiveSlide] = useState(0);
  // Active lit tile index for Profile grid (0 to 5)
  const [activeTile, setActiveTile] = useState(0);

  useEffect(() => {
    setIsLite(getIsLiteMode());
    const unsub = subscribeMotionBudget((lite) => setIsLite(lite));
    return unsub;
  }, []);

  useEffect(() => {
    if (prefersReduced || isLite) return;

    // Carousel slides shuffle loop
    const slideInterval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 2800);

    // Profile tiles light up in sequence
    const tileInterval = setInterval(() => {
      setActiveTile((prev) => (prev + 1) % 6);
    }, 700);

    return () => {
      clearInterval(slideInterval);
      clearInterval(tileInterval);
    };
  }, [prefersReduced, isLite]);

  const toggleTouchCard = (id: string) => {
    setActiveTouchCard((prev) => (prev === id ? null : id));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
      {workContent.projects.map((project: WorkItem, idx: number) => {
        const isMiddle = idx === 1;
        const isTouchActive = activeTouchCard === project.id;

        return (
          <WorkCard
            key={project.id}
            project={project}
            isMiddle={isMiddle}
            isTouchActive={isTouchActive}
            onToggleTouch={() => toggleTouchCard(project.id)}
            prefersReduced={prefersReduced || isLite}
            activeSlide={activeSlide}
            activeTile={activeTile}
          />
        );
      })}
    </div>
  );
}

interface WorkCardProps {
  project: WorkItem;
  isMiddle: boolean;
  isTouchActive: boolean;
  onToggleTouch: () => void;
  prefersReduced: boolean;
  activeSlide: number;
  activeTile: number;
}

function WorkCard({
  project,
  isMiddle,
  isTouchActive,
  onToggleTouch,
  prefersReduced,
  activeSlide,
  activeTile,
}: WorkCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, isHovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);

    // 3D tilt max +/- 6 degrees
    setTilt({
      rx: Math.max(-6, Math.min(6, -dy * 6)),
      ry: Math.max(-6, Math.min(6, dx * 6)),
      isHovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, isHovered: false });
  };

  return (
    <div
      tabIndex={0}
      data-cursor="view"
      onClick={onToggleTouch}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onToggleTouch();
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={clsx(
        "group relative overflow-hidden rounded-card aspect-[3/4] sm:aspect-[3/4.2] cursor-pointer select-none",
        "border border-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-[18px]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        project.id === "lawyer-brand" && "bg-primary/[0.14]",
        project.id === "doctor-brand" && "bg-[#2f7a5f]/[0.18]",
        project.id === "entrepreneur-brand" && "bg-[#f2b84b]/[0.12]",
        isMiddle && "lg:mt-10"
      )}
      style={{
        transform: prefersReduced
          ? undefined
          : `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: "transform 0.2s ease-out",
      }}
    >
      {/* Glare specular highlight */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 -z-0"
        style={{
          background:
            tilt.isHovered && !prefersReduced
              ? `radial-gradient(400px circle at ${50 + tilt.ry * 5}% ${
                  50 - tilt.rx * 5
                }%, rgba(255,255,255,0.15), transparent 70%)`
              : "none",
        }}
      />

      {/* Concept Work Label Tag */}
      <span className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full text-xs font-semibold bg-[#24202B]/90 text-white tracking-wide border border-white/10">
        {project.tag}
      </span>

      {/* Dynamic Mockup Canvas */}
      <div
        className={clsx(
          "absolute inset-0 flex items-center justify-center p-6 transition-transform duration-600 ease-reveal",
          "group-hover:scale-[0.92] group-hover:-translate-y-8",
          isTouchActive && "scale-[0.92] -translate-y-8"
        )}
      >
        {/* Mockup 1: Lawyer Reel */}
        {project.id === "lawyer-brand" && (
          <div className="w-[56%] aspect-[9/16] rounded-card bg-gradient-to-br from-[#3b2f4d] to-[#24202B] p-4 flex flex-col justify-end text-white relative shadow-2xl">
            {/* Play Button */}
            <div className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-glow animate-pulse">
              <span className="w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[14px] border-l-white ml-1" />
            </div>
            <b className="text-sm font-bold leading-tight tracking-tight">
              {project.mockup.title}
            </b>
            <small className="text-white/70 text-[11px] mt-2 block">
              {project.mockup.meta}
            </small>
            {/* Looping progress bar */}
            <div className="h-1 w-full bg-white/20 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-primary rounded-full animate-pulse w-3/4" />
            </div>
          </div>
        )}

        {/* Mockup 2: Doctor Carousels */}
        {project.id === "doctor-brand" && (
          <div className="relative w-[75%] h-[55%] flex items-center justify-center">
            {/* Card 1 */}
            <div
              className={clsx(
                "absolute w-[58%] aspect-[4/5] rounded-2xl p-3.5 font-bold text-xs leading-snug shadow-xl transition-all duration-600",
                "bg-white text-black -left-1 top-[10%] -rotate-6",
                "group-hover:-translate-x-4",
                activeSlide === 0 && "scale-105 z-10",
                activeSlide !== 0 && "scale-95 opacity-80"
              )}
            >
              Questions for your next checkup
            </div>
            {/* Card 2 */}
            <div
              className={clsx(
                "absolute w-[58%] aspect-[4/5] rounded-2xl p-3.5 font-bold text-xs leading-snug shadow-xl transition-all duration-600",
                "bg-primary text-white left-[22%] top-0 z-10",
                activeSlide === 1 && "scale-105 z-20",
                activeSlide !== 1 && "scale-95 opacity-90"
              )}
            >
              Read the label, not the claim
            </div>
            {/* Card 3 */}
            <div
              className={clsx(
                "absolute w-[58%] aspect-[4/5] rounded-2xl p-3.5 font-bold text-xs leading-snug shadow-xl transition-all duration-600",
                "bg-[#2f7a5f] text-white -right-1 top-[12%] rotate-6",
                "group-hover:translate-x-4",
                activeSlide === 2 && "scale-105 z-10",
                activeSlide !== 2 && "scale-95 opacity-80"
              )}
            >
              Myth or habit?
            </div>
          </div>
        )}

        {/* Mockup 3: Entrepreneur Profile */}
        {project.id === "entrepreneur-brand" && (
          <div className="w-[74%] bg-white rounded-card p-4.5 shadow-2xl text-black">
            <div className="w-12 h-12 rounded-full bg-primary mb-3 shadow-md" />
            <div className="h-2 rounded-full bg-[#e6dfd8] w-3/5 mb-2" />
            <div className="h-2 rounded-full bg-[#e6dfd8] w-4/5 mb-2" />
            <div className="h-2 rounded-full bg-[#e6dfd8] w-2/3 mb-4" />
            {/* 6 Grid Posts with sequential lighting */}
            <div className="grid grid-cols-3 gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((tileIdx) => {
                const isLit = activeTile === tileIdx;
                return (
                  <div
                    key={tileIdx}
                    className={clsx(
                      "aspect-square rounded-lg transition-all duration-300",
                      isLit
                        ? "bg-primary scale-105 shadow-glow"
                        : tileIdx % 2 === 0
                        ? "bg-[#24202B]"
                        : "bg-[#f1e3d8]"
                    )}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Hover / Focus Overlay with description & deliverables */}
      <div
        className={clsx(
          "absolute left-0 right-0 bottom-0 z-20 bg-[#120e1a]/80 backdrop-blur-2xl text-white",
          "border-t border-white/20 p-6 pt-5 rounded-t-[26px] transition-transform duration-500 ease-reveal",
          "translate-y-[64%] group-hover:translate-y-0 group-focus-visible:translate-y-0",
          isTouchActive && "translate-y-0"
        )}
      >
        <h3 className="text-lg font-bold tracking-tight mb-2">
          {project.overlay.title}
        </h3>
        <p className="text-xs text-[#cfc7dc] leading-relaxed mb-3">
          {project.overlay.description}
        </p>
        <ul className="text-xs text-[#cfc7dc] space-y-1.5 list-disc list-inside">
          {project.overlay.deliverables.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
