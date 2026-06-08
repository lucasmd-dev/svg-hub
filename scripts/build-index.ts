#!/usr/bin/env tsx
// scripts/build-index.ts
import { mkdirSync, writeFileSync, readdirSync, readFileSync, existsSync, statSync } from "fs";
import { join, basename, extname } from "path";
import { createRequire } from "module";

const req = createRequire(import.meta.url);
const ROOT = process.cwd();
const DATA = join(ROOT, "public", "data");
const SVG_DATA = join(DATA, "svg");
mkdirSync(DATA, { recursive: true });

// ── Types ────────────────────────────────────────────────────────────────────
interface RawIcon {
  name: string;
  library: string;
  style: "outline" | "filled" | "duotone" | "color" | "mono";
  markup: string;
  tags: string[];
}

// ── Category inference ───────────────────────────────────────────────────────
const CAT_KEYWORDS: Record<string, string[]> = {
  Interface:    ["home","menu","close","search","settings","filter","sort","grid","list","layout","panel","tab","window","button","toggle","check","radio","drag","zoom","badge","bell","notification","arrow","chevron","caret","spinner","loading","refresh","reload","back","forward","expand","collapse","plus","minus","edit","delete","trash","copy","paste","link","pin"],
  Logos:        ["github","react","vue","angular","svelte","next","vercel","google","facebook","twitter","instagram","linkedin","youtube","spotify","apple","microsoft","amazon","netflix","slack","discord","figma","adobe","stripe","logo","brand","tailwind","docker","linux","windows","android","ios"],
  Tecnologia:   ["code","terminal","command","cpu","server","database","cloud","api","bug","deploy","git","branch","commit","fork","pull","merge","keyboard","monitor","laptop","desktop","mobile","phone","tablet","usb","wifi","bluetooth","router","cable","chip","processor","memory","storage","file","folder"],
  Pessoas:      ["user","person","people","team","group","avatar","profile","account","contact","friend","member","employee","customer","admin","guest","human","face","body","hand","finger"],
  Transporte:   ["car","bus","truck","bike","bicycle","motorcycle","plane","airplane","train","ship","boat","helicopter","rocket","road","traffic","parking","route","navigation","taxi","ambulance","fire"],
  Negócios:     ["briefcase","office","building","corporate","business","company","work","job","career","meeting","presentation","chart","graph","analytics","report","document","contract","signature","handshake","deal","target","goal","strategy"],
  Natureza:     ["tree","leaf","flower","plant","sun","moon","cloud","rain","snow","wind","mountain","earth","globe","bird","fish","cat","dog","bug","bee","forest","ocean","river","beach"],
  Gaming:       ["game","gamepad","controller","joystick","dice","trophy","medal","achievement","level","player","sword","shield","magic","puzzle","chess","cards"],
  IA:           ["brain","ai","robot","neural","machine","learning","model","prompt","generate","magic","wand","sparkle","spark","intelligence","automation"],
  Financeiro:   ["money","dollar","euro","coin","wallet","bank","credit","payment","invoice","receipt","budget","finance","invest","stock","crypto","bitcoin","chart","profit","loss","tax","salary"],
  Arte:         ["brush","paint","pencil","pen","draw","design","art","canvas","color","palette","image","photo","picture","camera","film","music","note","audio","sound","video","record","mic","headphone","speaker"],
  Comida:       ["food","eat","drink","coffee","pizza","burger","apple","fruit","vegetable","restaurant","kitchen","chef","cooking","recipe","wine","beer","cake","bread","meat"],
  Saúde:        ["health","heart","medical","hospital","doctor","medicine","pill","syringe","dna","fitness","sport","exercise","gym","run","walk","pulse","stethoscope","tooth","eye"],
  Educação:     ["book","school","study","learn","education","graduation","diploma","certificate","knowledge","library","pencil","notebook","exam","teacher","class","lecture"],
  Comunicação:  ["message","chat","mail","email","phone","call","video","share","send","inbox","reply","forward","mention","comment","discuss","broadcast","satellite","antenna"],
  Mídia:        ["play","pause","stop","record","video","film","movie","stream","live","podcast","microphone","speaker","headphone","camera","tv","radio","subtitle","caption"],
  Segurança:    ["lock","unlock","password","key","shield","protect","secure","privacy","encrypt","vpn","firewall","auth","login","logout","scan","verify","identity"],
  Clima:        ["sun","rain","snow","wind","cloud","thunder","storm","fog","humidity","temperature","weather","umbrella","rainbow","lightning","tornado"],
  Esporte:      ["sport","ball","game","run","swim","bike","football","basketball","tennis","golf","race","gym","fitness","workout","medal","trophy","stadium"],
};

function inferCategories(name: string, library: string): string[] {
  if (library === "simple-icons") return ["Logos"];
  const lower = name.toLowerCase().replace(/[-_]/g, " ");
  const found: string[] = [];
  for (const [cat, kws] of Object.entries(CAT_KEYWORDS)) {
    if (kws.some((kw) => lower.includes(kw))) found.push(cat);
  }
  return found.length ? found.slice(0, 2) : ["Outro"];
}

function inferTags(name: string): string[] {
  return [...new Set(name.toLowerCase().replace(/[-_]/g, " ").split(" ").filter(Boolean))];
}

function ensureSvgTag(markup: string, fill = "none"): string {
  let m = markup.trim();
  if (!m.includes("xmlns")) m = m.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`);
  if (!m.includes("viewBox")) m = m.replace("<svg", `<svg viewBox="0 0 24 24"`);
  if (!m.includes("fill")) m = m.replace("<svg", `<svg fill="${fill}"`);
  return m;
}

// ── Loaders ──────────────────────────────────────────────────────────────────

function loadSimpleIcons(): RawIcon[] {
  const si = req("simple-icons") as Record<string, { slug: string; title: string; svg: string }>;
  const out: RawIcon[] = [];
  for (const key of Object.keys(si)) {
    if (!key.startsWith("si")) continue;
    const icon = si[key];
    if (!icon?.slug || !icon?.svg) continue;
    const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">${icon.svg}</svg>`;
    out.push({ name: icon.slug, library: "simple-icons", style: "color", markup, tags: [icon.slug, ...(icon.title ? [icon.title.toLowerCase()] : [])] });
  }
  console.log(`  simple-icons: ${out.length}`);
  return out;
}

function loadFromDir(dir: string, library: string, style: RawIcon["style"]): RawIcon[] {
  if (!existsSync(dir)) return [];
  const out: RawIcon[] = [];
  for (const file of readdirSync(dir)) {
    if (extname(file) !== ".svg") continue;
    const name = basename(file, ".svg");
    const markup = ensureSvgTag(readFileSync(join(dir, file), "utf-8"));
    out.push({ name, library, style, markup, tags: inferTags(name) });
  }
  return out;
}

function loadHeroicons(): RawIcon[] {
  const base = join(ROOT, "node_modules/heroicons");
  const out = [
    ...loadFromDir(join(base, "24/outline"), "heroicons", "outline").map((i) => ({ ...i, name: `${i.name}-outline` })),
    ...loadFromDir(join(base, "24/solid"), "heroicons", "filled").map((i) => ({ ...i, name: `${i.name}-solid` })),
  ];
  console.log(`  heroicons: ${out.length}`);
  return out;
}

function loadTabler(): RawIcon[] {
  const base = join(ROOT, "node_modules/@tabler/icons/icons");
  const out: RawIcon[] = [];
  for (const [subdir, style] of [["outline", "outline"], ["filled", "filled"]] as const) {
    const dir = join(base, subdir);
    if (existsSync(dir)) {
      out.push(...loadFromDir(dir, "tabler", style as RawIcon["style"]).map((i) => ({
        ...i,
        name: style === "filled" ? `${i.name}-filled` : i.name,
      })));
    }
  }
  console.log(`  tabler: ${out.length}`);
  return out;
}

function loadBootstrap(): RawIcon[] {
  const dir = join(ROOT, "node_modules/bootstrap-icons/icons");
  const out = loadFromDir(dir, "bootstrap", "filled");
  console.log(`  bootstrap: ${out.length}`);
  return out;
}

function loadBoxicons(): RawIcon[] {
  const base = join(ROOT, "node_modules/boxicons/svg");
  const out: RawIcon[] = [];
  for (const subdir of ["logos", "regular", "solid"]) {
    const style: RawIcon["style"] = subdir === "logos" ? "color" : subdir === "solid" ? "filled" : "outline";
    if (existsSync(join(base, subdir))) {
      out.push(...loadFromDir(join(base, subdir), "boxicons", style));
    }
  }
  console.log(`  boxicons: ${out.length}`);
  return out;
}

function loadRemix(): RawIcon[] {
  const base = join(ROOT, "node_modules/remixicon/icons");
  if (!existsSync(base)) { console.log("  remixicon: not found"); return []; }
  const out: RawIcon[] = [];
  for (const cat of readdirSync(base)) {
    const catPath = join(base, cat);
    if (!statSync(catPath).isDirectory()) continue;
    for (const file of readdirSync(catPath)) {
      if (extname(file) !== ".svg") continue;
      const name = basename(file, ".svg");
      const style: RawIcon["style"] = name.endsWith("-line") ? "outline" : "filled";
      const markup = ensureSvgTag(readFileSync(join(catPath, file), "utf-8"));
      const baseName = name.replace(/-line$|-fill$/, "");
      out.push({ name, library: "remix", style, markup, tags: inferTags(baseName) });
    }
  }
  console.log(`  remixicon: ${out.length}`);
  return out;
}

function loadFeather(): RawIcon[] {
  const feather = req("feather-icons") as { icons: Record<string, { toSvg(opts?: object): string }> };
  const out: RawIcon[] = [];
  for (const [name, icon] of Object.entries(feather.icons)) {
    const markup = ensureSvgTag(icon.toSvg({ width: 24, height: 24, stroke: "currentColor" }));
    out.push({ name, library: "feather", style: "outline", markup, tags: inferTags(name) });
  }
  console.log(`  feather: ${out.length}`);
  return out;
}

async function loadLucide(): Promise<RawIcon[]> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { createElement } = await import("react");
  const iconsDir = join(ROOT, "node_modules/lucide-react/dist/esm/icons");
  if (!existsSync(iconsDir)) { console.log("  lucide: icons dir not found"); return []; }

  const files = readdirSync(iconsDir).filter((f) => f.endsWith(".mjs") && !f.endsWith(".map"));
  const out: RawIcon[] = [];

  for (const file of files) {
    const iconName = basename(file, ".mjs");
    try {
      const mod = await import(join(iconsDir, file));
      const Comp = mod.default;
      if (Comp == null) continue;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const markup = renderToStaticMarkup(createElement(Comp as any, { size: 24, strokeWidth: 1.5 }));
      if (!markup.startsWith("<svg")) continue;
      out.push({ name: iconName, library: "lucide", style: "outline", markup, tags: inferTags(iconName) });
    } catch { /* skip broken */ }
  }
  console.log(`  lucide: ${out.length}`);
  return out;
}

function loadPhosphor(): RawIcon[] {
  const base = join(ROOT, "node_modules/@phosphor-icons/core/assets");
  const out: RawIcon[] = [];
  for (const [subdir, style] of [["regular", "outline"], ["fill", "filled"]] as const) {
    const dir = join(base, subdir);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      if (extname(file) !== ".svg") continue;
      // Files in fill/ already contain "-fill" suffix (e.g. "acorn-fill.svg")
      const name = basename(file, ".svg");
      const baseName = name.replace(/-fill$/, "");
      let markup = readFileSync(join(dir, file), "utf-8").trim();
      if (!markup.includes("xmlns")) markup = markup.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`);
      if (!markup.includes("fill=")) markup = markup.replace("<svg", `<svg fill="currentColor"`);
      out.push({ name, library: "phosphor", style: style as RawIcon["style"], markup, tags: inferTags(baseName) });
    }
  }
  console.log(`  phosphor: ${out.length}`);
  return out;
}

function loadOpenMoji(): RawIcon[] {
  const dataFile = join(ROOT, "node_modules/openmoji/data/openmoji.json");
  const svgDir = join(ROOT, "node_modules/openmoji/color/svg");
  if (!existsSync(dataFile) || !existsSync(svgDir)) { console.log("  openmoji: not found"); return []; }

  const data = JSON.parse(readFileSync(dataFile, "utf-8")) as Array<{
    hexcode: string; annotation: string; tags: string; group: string;
  }>;

  const out: RawIcon[] = [];
  for (const entry of data) {
    const svgPath = join(svgDir, `${entry.hexcode}.svg`);
    if (!existsSync(svgPath)) continue;
    const slug = entry.annotation.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const name = `${slug}-${entry.hexcode.toLowerCase()}`;
    const markup = readFileSync(svgPath, "utf-8").trim();
    const extraTags = entry.tags ? entry.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean) : [];
    out.push({ name, library: "openmoji", style: "color", markup, tags: [...new Set([...inferTags(slug), ...extraTags])] });
  }
  console.log(`  openmoji: ${out.length}`);
  return out;
}

interface FaEntry { iconName: string; icon: [number, number, string[], string, string | string[]] }

function loadFontAwesome(): RawIcon[] {
  const out: RawIcon[] = [];
  const packs: Array<[string, RawIcon["style"], string]> = [
    ["@fortawesome/free-solid-svg-icons",   "filled",  ""],
    ["@fortawesome/free-brands-svg-icons",  "color",   "-brand"],
    ["@fortawesome/free-regular-svg-icons", "outline", "-regular"],
  ];
  for (const [pkgName, style, suffix] of packs) {
    try {
      const pkg = req(pkgName) as Record<string, FaEntry>;
      for (const key of Object.keys(pkg)) {
        const entry = pkg[key];
        if (!entry?.iconName || !Array.isArray(entry.icon)) continue;
        const [w, h, , , svgPathData] = entry.icon;
        if (!svgPathData) continue;
        const pathStr = Array.isArray(svgPathData) ? svgPathData.join(" ") : svgPathData as string;
        const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="currentColor"><path d="${pathStr}"/></svg>`;
        out.push({ name: `${entry.iconName}${suffix}`, library: "fontawesome", style, markup, tags: inferTags(entry.iconName) });
      }
    } catch { console.warn(`  fontawesome ${pkgName}: load error`); }
  }
  console.log(`  fontawesome: ${out.length}`);
  return out;
}

function loadCssGg(): RawIcon[] {
  const dir = join(ROOT, "node_modules/css.gg/icons/svg");
  const out = loadFromDir(dir, "cssgg", "outline");
  console.log(`  cssgg: ${out.length}`);
  return out;
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n🔨 Building SVG Hub index...\n");

  const all: RawIcon[] = [
    ...loadSimpleIcons(),
    ...loadHeroicons(),
    ...loadTabler(),
    ...loadBootstrap(),
    ...loadBoxicons(),
    ...loadRemix(),
    ...loadFeather(),
    ...(await loadLucide()),
    ...loadPhosphor(),
    ...loadOpenMoji(),
    ...loadFontAwesome(),
    ...loadCssGg(),
  ];

  console.log(`\n📦 Total: ${all.length} icons\n`);

  const libCounts: Record<string, number> = {};
  const indexEntries: object[] = [];

  for (const raw of all) {
    const id = `${raw.library}/${raw.name}`;
    const categories = inferCategories(raw.name, raw.library);
    const tags = [...new Set([...raw.tags, ...categories.map((c) => c.toLowerCase())])];
    const entry = { id, name: raw.name, library: raw.library, style: raw.style, categories, tags, width: 24, height: 24 };

    const iconDir = join(SVG_DATA, raw.library);
    mkdirSync(iconDir, { recursive: true });
    writeFileSync(join(iconDir, `${raw.name}.json`), JSON.stringify({ ...entry, markup: raw.markup, license: "MIT", version: "1.0.0" }));

    indexEntries.push(entry);
    libCounts[raw.library] = (libCounts[raw.library] ?? 0) + 1;
  }

  writeFileSync(join(DATA, "index.json"), JSON.stringify(indexEntries));

  const libraries = [
    { id: "simple-icons", name: "Simple Icons",    description: "Free SVG icons for popular brands.",                                   iconCount: libCounts["simple-icons"] ?? 0, license: "CC0-1.0",    url: "https://simpleicons.org",           color: "#F97316", npmPackage: "simple-icons" },
    { id: "heroicons",    name: "Heroicons",        description: "Beautiful hand-crafted SVG icons by the Tailwind CSS team.",          iconCount: libCounts["heroicons"] ?? 0,    license: "MIT",        url: "https://heroicons.com",             color: "#3B82F6", npmPackage: "heroicons" },
    { id: "lucide",       name: "Lucide",           description: "Beautiful & consistent icon toolkit, fork of Feather.",               iconCount: libCounts["lucide"] ?? 0,       license: "ISC",        url: "https://lucide.dev",                color: "#10B981", npmPackage: "lucide-react" },
    { id: "tabler",       name: "Tabler Icons",     description: "5300+ free and open source SVG icons.",                              iconCount: libCounts["tabler"] ?? 0,       license: "MIT",        url: "https://tabler.io/icons",           color: "#F59E0B", npmPackage: "@tabler/icons" },
    { id: "feather",      name: "Feather",          description: "Simply beautiful open source icons.",                                iconCount: libCounts["feather"] ?? 0,      license: "MIT",        url: "https://feathericons.com",          color: "#6366F1", npmPackage: "feather-icons" },
    { id: "bootstrap",    name: "Bootstrap Icons",  description: "Official open source SVG icon library for Bootstrap.",               iconCount: libCounts["bootstrap"] ?? 0,    license: "MIT",        url: "https://icons.getbootstrap.com",    color: "#06B6D4", npmPackage: "bootstrap-icons" },
    { id: "remix",        name: "Remix Icons",      description: "Open-source neutral-style system symbols.",                          iconCount: libCounts["remix"] ?? 0,        license: "Apache-2.0", url: "https://remixicon.com",             color: "#8B5CF6", npmPackage: "remixicon" },
    { id: "boxicons",     name: "Boxicons",         description: "High quality web friendly icons.",                                   iconCount: libCounts["boxicons"] ?? 0,     license: "MIT",        url: "https://boxicons.com",              color: "#14B8A6", npmPackage: "boxicons" },
    { id: "phosphor",     name: "Phosphor Icons",   description: "Flexible icon family for interfaces, diagrams and presentations.",   iconCount: libCounts["phosphor"] ?? 0,     license: "MIT",        url: "https://phosphoricons.com",         color: "#EC4899", npmPackage: "@phosphor-icons/core" },
    { id: "openmoji",     name: "OpenMoji",         description: "Open-source emojis and illustrations for designers, devs & everyone.", iconCount: libCounts["openmoji"] ?? 0,  license: "CC BY-SA 4.0", url: "https://openmoji.org",             color: "#FCEA2B", npmPackage: "openmoji" },
    { id: "fontawesome",  name: "Font Awesome",     description: "The web's most popular icon set — solid, brands and regular.",       iconCount: libCounts["fontawesome"] ?? 0,  license: "Font Awesome Free License", url: "https://fontawesome.com", color: "#528DD7", npmPackage: "@fortawesome/free-solid-svg-icons" },
    { id: "cssgg",        name: "CSS.gg",           description: "700+ Pure CSS, SVG & Figma UI Icons.",                               iconCount: libCounts["cssgg"] ?? 0,        license: "MIT",        url: "https://css.gg",                   color: "#84CC16", npmPackage: "css.gg" },
  ];
  writeFileSync(join(DATA, "libraries.json"), JSON.stringify(libraries));

  console.log("✅ Done! Library counts:", libCounts);
}

main().catch((e) => { console.error(e); process.exit(1); });
