const SVG_ATTR_MAP: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "font-size": "fontSize",
  "font-family": "fontFamily",
  "text-anchor": "textAnchor",
  "dominant-baseline": "dominantBaseline",
  "xlink:href": "href",
};

function toJsxAttrs(svg: string): string {
  let out = svg;
  for (const [from, to] of Object.entries(SVG_ATTR_MAP)) {
    out = out.replaceAll(from + "=", to + "=");
  }
  out = out.replace(/ class=/g, " className=");
  return out;
}

function toPascalCase(name: string): string {
  return name
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function svgInline(markup: string): string {
  return markup;
}

export function toJsx(markup: string): string {
  return toJsxAttrs(markup);
}

export function toReact(markup: string, name: string): string {
  const componentName = toPascalCase(name);
  const jsxMarkup = toJsxAttrs(markup)
    .replace("<svg ", `<svg {...props} `)
    .replace(/ width="[^"]*"/, "")
    .replace(/ height="[^"]*"/, "");

  return `import type { SVGProps } from "react";

export function ${componentName}(props: SVGProps<SVGSVGElement>) {
  return (
    ${jsxMarkup}
  );
}`;
}

export function toVue(markup: string): string {
  return `<template>
  ${markup}
</template>`;
}

export function toSvelte(markup: string): string {
  const svelteMarkup = markup
    .replace("<svg ", `<svg width={size} height={size} `)
    .replace(/ width="[^"]*"/, "")
    .replace(/ height="[^"]*"/, "");

  return `<script lang="ts">
  export let size: number = 24;
  export let color: string = "currentColor";
</script>

${svelteMarkup}`;
}
