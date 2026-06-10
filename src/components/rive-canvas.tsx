"use client";

import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";

interface RiveCanvasProps {
  src: string;
  stateMachine?: string;
  className?: string;
}

export function RiveCanvas({
  src,
  stateMachine,
  className = "w-full h-full",
}: RiveCanvasProps) {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine ? [stateMachine] : undefined,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  return <RiveComponent className={className} />;
}
