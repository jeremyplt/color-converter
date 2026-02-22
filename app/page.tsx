"use client";
import { useState, useMemo } from "react";

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0")).join("");
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const hue2rgb = (p: number, q: number, t: number) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1/6) return p + (q - p) * 6 * t; if (t < 1/2) return q; if (t < 2/3) return p + (q - p) * (2/3 - t) * 6; return p; };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [Math.round(hue2rgb(p, q, h + 1/3) * 255), Math.round(hue2rgb(p, q, h) * 255), Math.round(hue2rgb(p, q, h - 1/3) * 255)];
}

export default function Home() {
  const [hex, setHex] = useState("#3B82F6");

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const hsl = useMemo(() => rgb ? rgbToHsl(...rgb) : null, [rgb]);

  const updateFromRgb = (r: number, g: number, b: number) => setHex(rgbToHex(r, g, b));
  const updateFromHsl = (h: number, s: number, l: number) => { const [r, g, b] = hslToRgb(h, s, l); setHex(rgbToHex(r, g, b)); };

  const shades = useMemo(() => {
    if (!rgb) return [];
    return [10, 20, 30, 40, 50, 60, 70, 80, 90].map((l) => {
      const h = hsl ? hsl[0] : 0;
      const s = hsl ? hsl[1] : 0;
      const [r, g, b] = hslToRgb(h, s, l);
      return { hex: rgbToHex(r, g, b), lightness: l };
    });
  }, [rgb, hsl]);

  const copy = (text: string) => navigator.clipboard.writeText(text);

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">🎨 Color Converter</h1>

      {/* Preview */}
      <div className="rounded-xl h-32 mb-6 border border-gray-800" style={{ backgroundColor: hex }} />

      {/* Hex */}
      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-4">
        <label className="text-sm text-gray-400 block mb-2">HEX</label>
        <div className="flex gap-2">
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-10 h-10 rounded cursor-pointer" />
          <input value={hex} onChange={(e) => setHex(e.target.value)} className="flex-1 bg-gray-800 rounded-lg px-3 py-2 text-sm font-mono uppercase" />
          <button onClick={() => copy(hex)} className="bg-gray-800 px-3 py-2 rounded-lg text-sm">📋</button>
        </div>
      </div>

      {/* RGB */}
      {rgb && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-4">
          <label className="text-sm text-gray-400 block mb-2">RGB</label>
          <div className="grid grid-cols-3 gap-3">
            {["R", "G", "B"].map((label, i) => (
              <div key={label}>
                <span className="text-xs text-gray-500">{label}</span>
                <input type="range" min={0} max={255} value={rgb[i]} onChange={(e) => { const v = [...rgb] as [number, number, number]; v[i] = Number(e.target.value); updateFromRgb(...v); }} className="w-full" />
                <input type="number" min={0} max={255} value={rgb[i]} onChange={(e) => { const v = [...rgb] as [number, number, number]; v[i] = Number(e.target.value); updateFromRgb(...v); }} className="w-full bg-gray-800 rounded px-2 py-1 text-sm text-center" />
              </div>
            ))}
          </div>
          <button onClick={() => copy(`rgb(${rgb.join(", ")})`)} className="mt-2 text-xs text-gray-400 hover:text-white">📋 rgb({rgb.join(", ")})</button>
        </div>
      )}

      {/* HSL */}
      {hsl && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-4">
          <label className="text-sm text-gray-400 block mb-2">HSL</label>
          <div className="grid grid-cols-3 gap-3">
            {[["H", 360], ["S", 100], ["L", 100]].map(([label, max], i) => (
              <div key={label as string}>
                <span className="text-xs text-gray-500">{label as string}</span>
                <input type="range" min={0} max={max as number} value={hsl[i]} onChange={(e) => { const v = [...hsl] as [number, number, number]; v[i] = Number(e.target.value); updateFromHsl(...v); }} className="w-full" />
                <input type="number" min={0} max={max as number} value={hsl[i]} onChange={(e) => { const v = [...hsl] as [number, number, number]; v[i] = Number(e.target.value); updateFromHsl(...v); }} className="w-full bg-gray-800 rounded px-2 py-1 text-sm text-center" />
              </div>
            ))}
          </div>
          <button onClick={() => copy(`hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`)} className="mt-2 text-xs text-gray-400 hover:text-white">📋 hsl({hsl[0]}, {hsl[1]}%, {hsl[2]}%)</button>
        </div>
      )}

      {/* Shades */}
      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <label className="text-sm text-gray-400 block mb-3">Shades</label>
        <div className="flex gap-1">
          {shades.map((s) => (
            <button key={s.lightness} onClick={() => copy(s.hex)} className="flex-1 h-12 rounded-lg cursor-pointer hover:ring-2 ring-white/30" style={{ backgroundColor: s.hex }} title={s.hex} />
          ))}
        </div>
      </div>
    </main>
  );
}
