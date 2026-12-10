(() => {
  const extensions = {
    cpp:"cpp", java:"java", python:"py", python3:"py", pythondata:"py",
    c:"c", csharp:"cs", javascript:"js", typescript:"ts", php:"php",
    swift:"swift", kotlin:"kt", dart:"dart", golang:"go", ruby:"rb",
    scala:"scala", rust:"rs", racket:"rkt", erlang:"erl", elixir:"ex",
    bash:"sh", mysql:"sql", mssql:"sql", oraclesql:"sql", postgresql:"sql",
    pandas:"py", javascriptreact:"js", go:"go", sql:"sql"
  };
  const names = {
    cpp:"C++", java:"Java", py:"Python", c:"C", cs:"C#", js:"JavaScript",
    ts:"TypeScript", go:"Go", rb:"Ruby", rs:"Rust", kt:"Kotlin", sql:"SQL",
    sh:"Bash", php:"PHP", swift:"Swift", dart:"Dart", scala:"Scala",
    rkt:"Racket", erl:"Erlang", ex:"Elixir"
  };
  const prefix = ext => ({py:"#",rb:"#",sh:"#",sql:"--",rkt:";",erl:"%",ex:"#"}[ext] || "//");
  const normalize = code => String(code).replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  const validSlug = slug => typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
  const pathPattern = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/solution\.([a-z0-9]+)$/i;
  const extension = lang => extensions[String(lang || "").toLowerCase()] || "";
  const languageName = ext => names[ext] || ext.toUpperCase();
  const humanTitle = slug => slug.split("-").map(s => s[0]?.toUpperCase() + s.slice(1)).join(" ");
  const line = value => String(value || "").replace(/[\r\n<>]/g, " ").trim();
  const md = value => line(value).replace(/([\\*_`\[\]|])/g, "\\$1");

  function parse(source, ext) {
    const text = normalize(source || "");
    const p = prefix(ext);
    const matches = [...text.matchAll(/^([ \t]*)(\/\/|#|--|;|%) ={3,}[ \t]*\n\1\2 Approach (\d+)\s*[—-]\s*([^\n]*)\n\1\2 Added: [^\n]*\n\1\2 ={3,}[ \t]*(?:\n|$)/gm)]
      .filter(m => m[2] === p);
    const parts = [];
    function add(start, end, name) {
      const segment = text.slice(start, end);
      if (!segment.trim()) return;
      const first = segment.match(/^(?:[ \t]*\n)*/)[0].length;
      const last = segment.match(/(?:\n[ \t]*)*$/)[0].length;
      parts.push({start:start + first, end:end - last, name,
        code:segment.slice(first, segment.length - last)});
    }
    if (!matches.length) add(0, text.length, "Original solution");
    else {
      add(0, matches[0].index, "Original solution");
      for (let i = 0; i < matches.length; i++) {
        const m = matches[i];
        add(m.index + m[0].length, matches[i + 1]?.index ?? text.length, m[4].trim() || "Approach " + m[3]);
      }
    }
    return {text, parts, max: Math.max(0, ...matches.map(m => Number(m[3])))};
  }

  // Conservative: keep all non-comment text and indentation. Do not guess at
  // comment syntax inside strings, template literals, or unsupported languages.
  function withoutComments(source, ext) {
    if (!["py","java","c","cpp","cs","go","kt","rs","swift","js","ts"].includes(ext)) return null;
    const s = normalize(source);
    // Complex literal forms require a real language parser. Leave these alone.
    if (s.includes("`") || s.includes("'''") || s.includes('"""') ||
        /(?:R"|@"|#")/.test(s) || /\\u+[0-9a-f]{4}/i.test(s) ||
        /\\\n/.test(s)) return null;
    let output = "";
    let quoted = "";
    for (let i = 0; i < s.length; i++) {
      const c = s[i], next = s[i+1];
      if (quoted) {
        output += c;
        if (c === "\\" && next != null) output += s[++i];
        else if (c === quoted) quoted = "";
        else if (c === "\n") return null;
        continue;
      }
      if (c === '"' || c === "'") { quoted = c; output += c; continue; }
      if (ext === "py" ? c === "#" : c === "/" && next === "/") {
        // A JS regex or a Python type/directive comment can matter semantically.
        if (ext === "py" &&
            /^#\s*(?:type:|noqa\b|coding\b|fmt:|pragma\b|!)/i.test(s.slice(i))) return null;
        while (i + 1 < s.length && s[i + 1] !== "\n") i++;
        continue;
      }
      if (c === "/" && next === "*" && ext !== "py") return null;
      if ((ext === "js" || ext === "ts") && c === "/") return null;
      output += c;
    }
    if (quoted) return null;
    return output.split("\n").map(s => s.trimEnd()).filter(s => s.trim()).join("\n");
  }

  function merge(existing, submitted, ext, date) {
    const incoming = normalize(submitted);
    const {text, parts, max} = parse(existing, ext);
    if (parts.some(p => p.code === incoming)) return {text: existing, kind:"duplicate"};
    const incomingLogic = withoutComments(incoming, ext);
    if (incomingLogic !== null) {
      const found = parts.find(p => withoutComments(p.code, ext) === incomingLogic);
      if (found) return {text:text.slice(0,found.start) + incoming + text.slice(found.end) + "\n",
        kind:"comments", previousCode:found.code};
    }
    if (!text.trim()) return {text:incoming + "\n", kind:"first"};
    const p = prefix(ext), n = Math.max(max,parts.length)+1;
    return {text:text + "\n\n" + [
      p + " ========================", p + " Approach " + n + " — Solution " + n,
      p + " Added: " + date, p + " ========================", "", incoming, ""
    ].join("\n"), kind:"append"};
  }
  const fence = (code, tag="") => {
    const f = "`".repeat(Math.max(3,...[...String(code).matchAll(/`+/g)].map(m => m[0].length + 1)));
    return f + tag + "\n" + code + "\n" + f;
  };
  const begin = kind => "<!-- lc-pusher:" + kind + ":start -->";
  const end = kind => "<!-- lc-pusher:" + kind + ":end -->";
  function updateSection(old, kind, body, isLegacy = false, heading = "") {
    const first = begin(kind), last = end(kind);
    const block = first + "\n" + body.trim() + "\n" + last;
    const start = old.indexOf(first), stop = old.indexOf(last, start + first.length);
    if (start >= 0 && stop >= 0) return old.slice(0,start) + block + old.slice(stop + last.length);
    if (start >= 0 || old.includes(last)) throw new Error("README has an incomplete managed section. Fix the markers before syncing.");
    if (isLegacy && old.trim()) return (heading ? heading + "\n\n" : "") + block +
      "\n\n<details>\n<summary>Previous README (preserved)</summary>\n\n" + old.trimEnd() + "\n\n</details>\n";
    return (old.trim() ? old.trimEnd() + "\n\n" : (heading ? heading + "\n\n" : "")) + block + "\n";
  }

  async function digest(text) {
    const bytes = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map(n => n.toString(16).padStart(2,"0")).join("");
  }
  function readRecords(readme, kind) {
    const m = readme.match(new RegExp("<!-- lc-pusher-records:" + kind + " ([a-zA-Z0-9+/=]+) -->"));
    if (!m) return {};
    try {
      const obj = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),x => x.charCodeAt(0))));
      return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : {};
    } catch { return {}; }
  }
  function recordLine(kind, obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let binary = "";
    for (let i=0;i<bytes.length;i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
    return "<!-- lc-pusher-records:" + kind + " " + btoa(binary) + " -->";
  }

  globalThis.LC = {validSlug,pathPattern,extension,languageName,humanTitle,line,md,
    parse,merge,fence,updateSection,digest,readRecords,recordLine};
})();
