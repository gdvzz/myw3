#!/usr/bin/env python3
"""SPECIFICATION.md 的本地预览网页（零依赖，仅用 Python 标准库）。

每次请求都重新读取 SPECIFICATION.md；页面每 3 秒检查文件修改时间，
文件变化后自动刷新，因此规格文档更新时网页会自动同步。

用法：
    python3 tools/spec_viewer.py
    python3 tools/spec_viewer.py --port 4173 --no-open
"""

from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import sys
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPEC = ROOT / "SPECIFICATION.md"


def esc(text: str) -> str:
    return html.escape(text, quote=False)


def plain(text: str) -> str:
    return re.sub(r"[`*_]", "", text).strip()


def inline(text: str) -> str:
    """行内 Markdown：代码、加粗、斜体、链接。"""
    codes: list[str] = []

    def hold(match: re.Match) -> str:
        codes.append(match.group(1))
        return f"@@CODE{len(codes) - 1}@@"

    s = re.sub(r"`([^`]+)`", hold, esc(text))
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", s)
    s = re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        lambda m: f'<a href="{m.group(2)}" target="_blank" rel="noopener">{m.group(1)}</a>',
        s,
    )
    for i, code in enumerate(codes):
        s = s.replace(f"@@CODE{i}@@", f"<code>{code}</code>")
    return s


def slug(text: str, used: set[str]) -> str:
    base = re.sub(r"[^\w\u4e00-\u9fff\- ]", "", plain(text).lower()).strip().replace(" ", "-") or "section"
    candidate, n = base, 2
    while candidate in used:
        candidate, n = f"{base}-{n}", n + 1
    used.add(candidate)
    return candidate


def row_cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def render(md: str) -> tuple[str, list[tuple[int, str, str]]]:
    lines = md.splitlines()
    out: list[str] = []
    toc: list[tuple[int, str, str]] = []
    used: set[str] = set()
    i = 0

    special = lambda s: (
        s.startswith("```")
        or s.startswith(">")
        or s.startswith("|")
        or bool(re.match(r"^#{1,6}\s", s))
        or bool(re.match(r"^(?:[-*+]|\d+\.)\s", s))
        or bool(re.fullmatch(r"-{3,}", s))
    )

    while i < len(lines):
        line = lines[i].strip()
        if not line:
            i += 1
            continue

        # 代码块
        if line.startswith("```"):
            lang = line[3:].strip()
            i += 1
            buf: list[str] = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            cls = f' class="language-{esc(lang)}"' if lang else ""
            out.append(f"<pre><code{cls}>{esc(chr(10).join(buf))}</code></pre>")
            continue

        # 标题
        m = re.match(r"^(#{1,6})\s+(.*)$", line)
        if m:
            level, text = len(m.group(1)), m.group(2).strip()
            title = plain(text)
            anchor = slug(title, used)
            out.append(f'<h{level} id="{anchor}">{inline(text)}</h{level}>')
            if level in (2, 3):
                toc.append((level, title, anchor))
            i += 1
            continue

        # 分隔线
        if re.fullmatch(r"(?:-{3,}|\*{3,})", line):
            out.append("<hr>")
            i += 1
            continue

        # 引用
        if line.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip().lstrip(">").strip())
                i += 1
            out.append("<blockquote>" + "".join(f"<p>{inline(x)}</p>" for x in buf if x) + "</blockquote>")
            continue

        # 表格
        if (
            line.startswith("|")
            and i + 1 < len(lines)
            and re.fullmatch(r"\|?[\s:|\-]+\|?", lines[i + 1].strip())
            and "-" in lines[i + 1]
        ):
            header = row_cells(line)
            aligns = [c for c in row_cells(lines[i + 1].strip())]
            i += 2

            def align_of(cell: str) -> str:
                if cell.startswith(":") and cell.endswith(":"):
                    return "center"
                if cell.endswith(":"):
                    return "right"
                return "left"

            styles = [f"text-align:{align_of(a)}" for a in aligns]

            def cells_html(cells: list[str], tag: str) -> str:
                parts = []
                for idx, cell in enumerate(cells):
                    style = styles[idx] if idx < len(styles) else "text-align:left"
                    parts.append(f'<{tag} style="{style}">{inline(cell)}</{tag}>')
                return "<tr>" + "".join(parts) + "</tr>"

            body = [cells_html(header, "th")]
            while i < len(lines) and lines[i].strip().startswith("|"):
                body.append(cells_html(row_cells(lines[i].strip()), "td"))
                i += 1
            out.append("<div class=\"table-wrap\"><table>" + "".join(body) + "</table></div>")
            continue

        # 列表
        list_match = re.match(r"^(?:[-*+]|\d+\.)\s+(.*)$", line)
        if list_match:
            ordered = bool(re.match(r"^\d+\.", line))
            items: list[str] = []
            while i < len(lines):
                im = re.match(r"^(?:[-*+]|\d+\.)\s+(.*)$", lines[i].strip())
                if not im:
                    break
                items.append(im.group(1))
                i += 1
            tag = "ol" if ordered else "ul"
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>")
            continue

        # 段落
        buf = [line]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if not nxt or special(nxt):
                break
            buf.append(nxt)
            i += 1
        out.append("<p>" + inline(" ".join(buf)) + "</p>")

    return "\n".join(out), toc


TEMPLATE = """<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>规格说明书 · 本地预览</title>
<style>
  :root {
    --bg: #f7f8fa; --panel: #ffffff; --text: #1f2329; --muted: #6b7280;
    --line: #e5e7eb; --accent: #2f5d8a; --code-bg: #f3f4f6; --quote: #eef3f8;
    --shadow: 0 1px 3px rgba(0,0,0,.06);
  }
  html[data-theme="dark"] {
    --bg: #14161a; --panel: #1c1f24; --text: #e6e8eb; --muted: #9ca3af;
    --line: #30343b; --accent: #7fb3e0; --code-bg: #262a31; --quote: #212831;
    --shadow: 0 1px 3px rgba(0,0,0,.35);
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Inter", "Segoe UI", sans-serif;
    line-height: 1.75; -webkit-font-smoothing: antialiased; }
  header { position: sticky; top: 0; z-index: 10; background: var(--panel);
    border-bottom: 1px solid var(--line); box-shadow: var(--shadow); }
  .bar { max-width: 1400px; margin: 0 auto; padding: 14px 28px; display: flex;
    align-items: center; gap: 16px; flex-wrap: wrap; }
  .brand { font-size: 17px; font-weight: 650; letter-spacing: .01em; }
  .brand span { color: var(--muted); font-weight: 400; font-size: 13px; margin-left: 8px; }
  .meta { color: var(--muted); font-size: 12px; margin-left: auto; text-align: right; }
  .meta b { color: var(--accent); font-weight: 500; }
  button, .btn { font: inherit; font-size: 13px; color: var(--text); background: var(--panel);
    border: 1px solid var(--line); border-radius: 7px; padding: 6px 12px; cursor: pointer;
    text-decoration: none; display: inline-block; }
  button:hover, .btn:hover { border-color: var(--accent); color: var(--accent); }
  .layout { max-width: 1400px; margin: 0 auto; display: grid;
    grid-template-columns: 268px minmax(0, 1fr); gap: 36px; padding: 32px 28px 80px; }
  nav { position: sticky; top: 82px; align-self: start; max-height: calc(100vh - 110px);
    overflow: auto; border-right: 1px solid var(--line); padding-right: 18px; }
  .nav-title { font-size: 11px; text-transform: uppercase; letter-spacing: .12em;
    color: var(--muted); margin: 4px 0 12px; }
  nav a { display: block; color: var(--muted); text-decoration: none; font-size: 13px;
    padding: 5px 8px; border-radius: 6px; line-height: 1.5; }
  nav a:hover { background: var(--code-bg); color: var(--accent); }
  nav a.toc-l3 { padding-left: 22px; font-size: 12px; }
  article { max-width: 920px; background: var(--panel); border: 1px solid var(--line);
    border-radius: 12px; padding: 44px 52px 64px; box-shadow: var(--shadow); }
  h1, h2, h3, h4 { line-height: 1.35; margin: 1.8em 0 .6em; }
  h1 { font-size: 30px; margin-top: 0; letter-spacing: -.01em; }
  h2 { font-size: 22px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
  h3 { font-size: 17px; }
  h4 { font-size: 15px; }
  p { margin: .8em 0; }
  a { color: var(--accent); }
  code { font-family: "SF Mono", Menlo, Consolas, monospace; font-size: .9em;
    background: var(--code-bg); padding: 2px 6px; border-radius: 4px; }
  pre { background: var(--code-bg); border: 1px solid var(--line); border-radius: 9px;
    padding: 18px 20px; overflow: auto; line-height: 1.6; }
  pre code { background: none; padding: 0; font-size: 13px; }
  blockquote { margin: 1.2em 0; padding: 10px 18px; background: var(--quote);
    border-left: 3px solid var(--accent); border-radius: 0 8px 8px 0; color: var(--muted); }
  blockquote p { margin: .25em 0; }
  hr { border: 0; border-top: 1px solid var(--line); margin: 2.4em 0; }
  ul, ol { padding-left: 24px; }
  li { margin: .35em 0; }
  .table-wrap { overflow-x: auto; margin: 1.2em 0; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { border: 1px solid var(--line); padding: 9px 12px; vertical-align: top; }
  th { background: var(--code-bg); font-weight: 600; white-space: nowrap; }
  @media (max-width: 900px) {
    .layout { grid-template-columns: 1fr; padding: 20px 14px 60px; gap: 20px; }
    nav { position: static; max-height: none; border-right: 0; border-bottom: 1px solid var(--line);
      padding: 0 0 16px; }
    article { padding: 26px 20px 44px; }
    .meta { width: 100%; margin-left: 0; text-align: left; }
  }
  @media print {
    header, nav, button { display: none !important; }
    body { background: #fff; }
    article { border: 0; box-shadow: none; padding: 0; }
  }
</style>
</head>
<body>
<header>
  <div class="bar">
    <div class="brand">规格说明书 <span>SPECIFICATION.md · 本地预览</span></div>
    <div class="meta">最后更新：<b>{{MTIME}}</b><br><span id="syncState">{{SYNC}}</span></div>
    <button id="themeBtn" type="button">主题</button>
    <button id="refreshBtn" type="button">刷新</button>
    <a class="btn" href="/source" target="_blank" rel="noopener">查看 Markdown</a>
  </div>
</header>
<div class="layout">
  <nav>
    <div class="nav-title">目录</div>
    {{TOC}}
  </nav>
  <article>
    {{BODY}}
  </article>
</div>
<script>
  const key = 'spec-viewer-theme';
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeBtn');
  function apply(t) {
    root.dataset.theme = t;
    themeBtn.textContent = t === 'dark' ? '亮色' : '暗色';
  }
  let saved = localStorage.getItem(key);
  if (!saved) saved = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  apply(saved);
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(key, next);
    apply(next);
  });
  document.getElementById('refreshBtn').addEventListener('click', () => location.reload());

  let lastMtime = {{MTIME_MS}};
  const state = document.getElementById('syncState');
  async function sync() {
    try {
      const res = await fetch('/meta', { cache: 'no-store' });
      const data = await res.json();
      if (data.mtime !== lastMtime) { location.reload(); return; }
      state.textContent = '已同步 · 每 3 秒自动检查更新';
    } catch (e) {
      state.textContent = '连接中断 · 请检查服务是否运行';
    }
  }
  setInterval(sync, 3000);
</script>
</body>
</html>
"""


def build_html() -> str:
    md = SPEC.read_text(encoding="utf-8")
    body, toc = render(md)
    stat = SPEC.stat()
    mtime = datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S")
    toc_html = "".join(
        f'<a class="toc-l{level}" href="#{anchor}">{esc(title)}</a>' for level, title, anchor in toc
    )
    return (
        TEMPLATE.replace("{{BODY}}", body)
        .replace("{{TOC}}", toc_html)
        .replace("{{MTIME}}", esc(mtime))
        .replace("{{MTIME_MS}}", str(int(stat.st_mtime * 1000)))
        .replace("{{SYNC}}", "已同步 · 每 3 秒自动检查更新")
    )


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt: str, *args: object) -> None:
        pass  # 保持终端安静

    def send(self, data: bytes, content_type: str, status: int = 200) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        if self.path == "/meta":
            stat = SPEC.stat()
            payload = json.dumps({"mtime": int(stat.st_mtime * 1000), "size": stat.st_size})
            self.send(payload.encode(), "application/json; charset=utf-8")
        elif self.path == "/source":
            self.send(SPEC.read_bytes(), "text/markdown; charset=utf-8")
        elif self.path in ("/", "/index.html"):
            self.send(build_html().encode("utf-8"), "text/html; charset=utf-8")
        else:
            self.send(b"Not Found", "text/plain; charset=utf-8", 404)


def main() -> None:
    parser = argparse.ArgumentParser(description="本地预览 SPECIFICATION.md")
    parser.add_argument("--port", type=int, default=4173, help="端口，默认 4173")
    parser.add_argument("--no-open", action="store_true", help="不自动打开浏览器")
    args = parser.parse_args()

    if not SPEC.exists():
        sys.exit(f"找不到规格文档：{SPEC}")

    url = f"http://127.0.0.1:{args.port}/"
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    except OSError:
        print(f"端口 {args.port} 已被占用，预览服务可能已在运行，直接打开：{url}")
        if not args.no_open and sys.platform == "darwin":
            subprocess.Popen(["open", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return

    print(f"规格预览已启动：{url}")
    print(f"文档来源：{SPEC}")
    print("文件变化后页面会自动刷新。按 Ctrl+C 停止。")

    if not args.no_open and sys.platform == "darwin":
        subprocess.Popen(["open", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
