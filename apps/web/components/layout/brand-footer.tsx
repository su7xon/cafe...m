"use client";

// Sidebar footer credit. House brand only — no upstream author or vendor
// links are shown inside the cafe's own staff app.
export function BrandFooter({ collapsed = false }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <div className="border-t border-sidebar-border px-1 py-3 text-center text-[10px] leading-none font-bold tracking-wide text-sidebar-foreground/60">
        TC
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1.5 border-t border-sidebar-border px-4 py-3">
      <span className="text-xs text-sidebar-foreground/70">Made by PixelDraft</span>
      {/* eslint-disable-next-line @next/next/no-img-element -- maker badge, theme-independent by design */}
      <img src="/pixel-draft-logo.png" alt="PixelDraft" className="h-10 w-auto" />
    </div>
  );
}
