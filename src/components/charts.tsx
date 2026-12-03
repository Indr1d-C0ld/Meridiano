import { useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/compass/bank";

type View = typeof import("@/components/charts-view");

function useCharts() {
  const [view, setView] = useState<View | null>(null);
  useEffect(() => {
    let live = true;
    void import("@/components/charts-view").then((mod) => {
      if (live) setView(mod);
    });
    return () => {
      live = false;
    };
  }, []);
  return view;
}

function Frame({ children }: { children?: ReactNode }) {
  return <div className="h-72 animate-pulse bg-paper-2/60">{children}</div>;
}

export function FamilySlot(props: { rows: { name: string; n: number }[] }) {
  const view = useCharts();
  if (!view) return <Frame />;
  return <view.FamilyBars {...props} />;
}

export function VisitSlot(props: {
  rows: { day: string; visits: number; people: number }[];
  lang: Lang;
}) {
  const view = useCharts();
  if (!view) return <Frame />;
  return <view.VisitArea {...props} />;
}

export function RatingSlot(props: { rows: { rating: string; n: number }[] }) {
  const view = useCharts();
  if (!view) return <Frame />;
  return <view.RatingBars {...props} />;
}
