"use client";
import { useState } from "react";
import { cx } from "@/lib/tokens";
import type { IconStyle } from "@/lib/tokens";

const PRESET_COLORS = [
  "#a78bfa", "#ffffff", "#f8fafc", "#64748b",
  "#f97316", "#10b981", "#f43f5e", "#0ea5e9",
  "#eab308", "#ec4899",
];

const EXPORT_SIZES = [16, 32, 64, 128, 256, 512];

interface Props {
  markup: string;
  name: string;
  iconStyle: IconStyle;
}

function applyStyles(markup: string, opts: {
  color: string; strokeWidth: number; size: number;
  isColorIcon: boolean; isOutline: boolean;
}): string {
  let m = markup;
  if (!opts.isColorIcon) {
    m = m.replace(/stroke="(?!none)[^"]*"/g, `stroke="${opts.color}"`);
    m = m.replace(/fill="(?!none)[^"]*"/g, `fill="${opts.color}"`);
  }
  if (opts.isOutline) {
    if (m.includes("stroke-width=")) {
      m = m.replace(/stroke-width="[^"]*"/g, `stroke-width="${opts.strokeWidth}"`);
    } else {
      m = m.replace("<svg", `<svg stroke-width="${opts.strokeWidth}"`);
    }
  }
  m = m.replace(/ width="[^"]*"/g, ` width="${opts.size}"`);
  m = m.replace(/ height="[^"]*"/g, ` height="${opts.size}"`);
  if (!m.includes(" width=")) m = m.replace("<svg", `<svg width="${opts.size}"`);
  if (!m.includes(" height=")) m = m.replace("<svg", `<svg height="${opts.size}"`);
  return m;
}

export default function SvgPreview({ markup, name, iconStyle }: Props) {
  const [previewSize, setPreviewSize] = useState(128);
  const [color, setColor] = useState("#a78bfa");
  const [hexInput, setHexInput] = useState("#a78bfa");
  const [strokeWidth, setStrokeWidth] = useState(1.5);
  const [opacity, setOpacity] = useState(100);
  const [bg, setBg] = useState<"dark" | "light" | "transparent">("dark");
  const [exportSize, setExportSize] = useState(256);
  const [fullscreen, setFullscreen] = useState(false);

  const isColorIcon = iconStyle === "color";
  const isOutline = iconStyle === "outline" || iconStyle === "duotone";

  const opts = { color, strokeWidth, isColorIcon, isOutline };
  const styledMarkup = applyStyles(markup, { ...opts, size: previewSize });

  function commitHex(v: string) {
    const hex = v.startsWith("#") ? v : `#${v}`;
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
      setColor(hex);
      setHexInput(hex);
    } else {
      setHexInput(color);
    }
  }

  function pickColor(c: string) {
    setColor(c);
    setHexInput(c);
  }

  async function downloadSvg() {
    const final = applyStyles(markup, { ...opts, size: exportSize });
    const a = document.createElement("a");
    a.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(final)}`;
    a.download = `${name}.svg`;
    a.click();
  }

  async function downloadPng() {
    const final = applyStyles(markup, { ...opts, size: exportSize });
    const canvas = document.createElement("canvas");
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext("2d")!;
    if (bg !== "transparent") {
      ctx.fillStyle = bg === "light" ? "#ffffff" : "#0d1117";
      ctx.fillRect(0, 0, exportSize, exportSize);
    }
    const blob = new Blob([final], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => { ctx.drawImage(img, 0, 0, exportSize, exportSize); resolve(); };
      img.onerror = () => resolve();
      img.src = url;
    });
    URL.revokeObjectURL(url);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${name}-${exportSize}px.png`;
    a.click();
  }

  const bgStyle: React.CSSProperties =
    bg === "dark" ? { background: "#0d1117" } :
    bg === "light" ? { background: "#ffffff" } :
    { backgroundImage: "repeating-conic-gradient(#80808040 0% 25%, transparent 0% 50%)", backgroundSize: "16px 16px" };

  const fsMarkup = applyStyles(markup, { ...opts, size: 256 });

  return (
    <div className="flex flex-col gap-6">
      {/* Preview area */}
      <div
        className="relative flex h-80 items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)]"
        style={bgStyle}
      >
        {!isColorIcon && (
          <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 40%, ${color}20 0%, transparent 65%)` }} />
        )}
        <div style={{ opacity: opacity / 100 }} dangerouslySetInnerHTML={{ __html: styledMarkup }} />

        {/* BG toggles */}
        <div className="absolute bottom-3 left-3 flex gap-1">
          {(["dark", "light", "transparent"] as const).map((b) => (
            <button key={b} onClick={() => setBg(b)} title={b}
              className={cx("size-7 rounded-lg border text-[10px] transition-all",
                bg === b
                  ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
                  : "border-[var(--line)] bg-black/40 text-[var(--content-muted)] hover:border-[var(--line-strong)]"
              )}>
              {b === "dark" ? "◐" : b === "light" ? "☀" : "⊞"}
            </button>
          ))}
        </div>

        {/* Size badge */}
        <div className="absolute bottom-3 right-12 rounded-md bg-black/50 px-2 py-0.5 text-[10px] text-[var(--content-muted)]">
          {previewSize}px
        </div>

        {/* Fullscreen */}
        <button onClick={() => setFullscreen(true)}
          className="absolute bottom-3 right-3 flex size-7 items-center justify-center rounded-lg border border-[var(--line)] bg-black/40 text-[var(--content-muted)] transition-all hover:border-[var(--line-strong)] hover:text-[var(--content)]">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
            <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
          </svg>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-5">
        {/* Color */}
        {!isColorIcon && (
          <div className="flex flex-col gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Cor</span>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_COLORS.map((c) => (
                <button key={c} onClick={() => pickColor(c)} title={c}
                  className={cx("size-6 shrink-0 rounded-md transition-all hover:scale-110",
                    color === c && "ring-2 ring-white/60 ring-offset-2 ring-offset-[var(--surface)]"
                  )}
                  style={{ background: c, boxShadow: c === "#ffffff" || c === "#f8fafc" ? "inset 0 0 0 1px rgba(255,255,255,0.15)" : undefined }}
                />
              ))}
              {/* Native color picker swatch */}
              <label className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-[var(--line-strong)] transition-all hover:border-[var(--brand-border)]">
                <span className="pointer-events-none text-[9px] font-bold text-[var(--content-muted)]">+</span>
                <input type="color" value={color}
                  onChange={(e) => pickColor(e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
              </label>
              {/* Hex input */}
              <input
                type="text" value={hexInput} maxLength={7}
                onChange={(e) => setHexInput(e.target.value)}
                onBlur={(e) => commitHex(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && commitHex(hexInput)}
                className="h-6 w-24 rounded-md border border-[var(--line)] bg-[var(--surface-input)] px-2 text-[11px] font-mono text-[var(--content-secondary)] focus:border-[var(--brand-border)] focus:outline-none"
                spellCheck={false}
              />
              {/* Live preview dot */}
              <div className="size-4 rounded-full border border-[var(--line)]" style={{ background: color }} />
            </div>
          </div>
        )}

        {/* Stroke width — outline icons only */}
        {isOutline && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Espessura do traço</span>
              <span className="font-mono text-[11px] text-[var(--content-secondary)]">{strokeWidth}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-[var(--content-muted)]">0.5</span>
              <input type="range" min={0.5} max={4} step={0.25} value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="flex-1 accent-[var(--brand)]" />
              <span className="text-[10px] text-[var(--content-muted)]">4</span>
            </div>
          </div>
        )}

        {/* Opacity */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Opacidade</span>
            <span className="font-mono text-[11px] text-[var(--content-secondary)]">{opacity}%</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[var(--content-muted)]">10%</span>
            <input type="range" min={10} max={100} step={5} value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="flex-1 accent-[var(--brand)]" />
            <span className="text-[10px] text-[var(--content-muted)]">100%</span>
          </div>
        </div>

        {/* Preview size */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Tamanho preview</span>
            <span className="font-mono text-[11px] text-[var(--content-secondary)]">{previewSize}px</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[var(--content-muted)]">24</span>
            <input type="range" min={24} max={256} step={8} value={previewSize}
              onChange={(e) => setPreviewSize(Number(e.target.value))}
              className="flex-1 accent-[var(--brand)]" />
            <span className="text-[10px] text-[var(--content-muted)]">256</span>
          </div>
        </div>

        {/* Export section */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-card)] p-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Exportar</span>
          <div className="flex flex-wrap gap-1.5">
            {EXPORT_SIZES.map((s) => (
              <button key={s} onClick={() => setExportSize(s)}
                className={cx("rounded-lg border px-2.5 py-1 text-[11px] font-mono transition-all",
                  exportSize === s
                    ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
                    : "border-[var(--line)] text-[var(--content-muted)] hover:border-[var(--line-strong)] hover:text-[var(--content-secondary)]"
                )}>
                {s}px
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={downloadSvg}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-card)] py-2.5 text-[12px] font-medium text-[var(--content-secondary)] transition-all hover:border-[var(--line-strong)] hover:text-[var(--content)]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              SVG
            </button>
            <button onClick={downloadPng}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[var(--brand-bright)] to-[var(--brand)] py-2.5 text-[12px] font-semibold text-white shadow-[0_4px_20px_var(--brand-glow)] transition-all hover:shadow-[0_6px_28px_var(--brand-glow-strong)]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              PNG {exportSize}px
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen overlay */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setFullscreen(false)}
        >
          <div
            className="flex items-center justify-center rounded-3xl border border-[var(--line)] p-20"
            style={bgStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ opacity: opacity / 100 }} dangerouslySetInnerHTML={{ __html: fsMarkup }} />
          </div>
          <button
            onClick={() => setFullscreen(false)}
            className="absolute right-6 top-6 flex size-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] text-[var(--content)] transition-all hover:bg-[var(--surface-card)]"
          >
            ✕
          </button>
          <p className="absolute bottom-6 text-[12px] text-[var(--content-muted)]">Clique fora para fechar · ESC</p>
        </div>
      )}
    </div>
  );
}
