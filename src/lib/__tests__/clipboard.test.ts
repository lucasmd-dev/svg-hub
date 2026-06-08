import { describe, it, expect } from "vitest";
import { svgInline, toJsx, toReact, toVue, toSvelte } from "../clipboard";

const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" class="icon"><path d="M12 4v16"/></svg>`;

describe("svgInline", () => {
  it("returns markup unchanged", () => {
    expect(svgInline(rawSvg)).toBe(rawSvg);
  });
});

describe("toJsx", () => {
  it("converts stroke-width to strokeWidth", () => {
    expect(toJsx(rawSvg)).toContain("strokeWidth");
    expect(toJsx(rawSvg)).not.toContain("stroke-width");
  });
  it("converts stroke-linecap to strokeLinecap", () => {
    expect(toJsx(rawSvg)).toContain("strokeLinecap");
  });
  it("converts class to className", () => {
    expect(toJsx(rawSvg)).toContain("className");
    expect(toJsx(rawSvg)).not.toContain(' class=');
  });
});

describe("toReact", () => {
  it("wraps in a named functional component", () => {
    const out = toReact(rawSvg, "my-icon");
    expect(out).toContain("export function MyIcon");
  });
  it("includes SVGProps spread", () => {
    expect(toReact(rawSvg, "my-icon")).toContain("SVGProps<SVGSVGElement>");
  });
  it("PascalCases kebab names", () => {
    expect(toReact(rawSvg, "arrow-right")).toContain("export function ArrowRight");
  });
});

describe("toVue", () => {
  it("wraps in a Vue SFC template", () => {
    expect(toVue(rawSvg)).toContain("<template>");
    expect(toVue(rawSvg)).toContain("</template>");
  });
});

describe("toSvelte", () => {
  it("wraps in a Svelte component with script", () => {
    expect(toSvelte(rawSvg)).toContain("<script");
    expect(toSvelte(rawSvg)).toContain("export let size");
  });
});
