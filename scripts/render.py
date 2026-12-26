#!/usr/bin/env python3
"""MG Recipe Studio — Deterministic 9:16 Motion Graphic Showcase & Tutorial Renderer.

Usage examples:
  # Render preview stills for one or all templates
  uv run --with playwright python render.py --spec projects/1329_navy_pants/spec.json --template bento_gold --stills 0.5,4.2,7.5,11.0 --out output/stills_a

  # Render full 1080x1920@30fps MP4 with synced audio
  uv run --with playwright python render.py --spec projects/1329_navy_pants/spec.json --template bento_gold --out output/1329_bento_gold.mp4

  # Run layout overlap/overflow audit only
  uv run --with playwright python render.py --spec projects/1329_navy_pants/spec.json --template bento_gold --audit
"""

import argparse
import functools
import hashlib
import http.server
import json
import os
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
ENGINE_DIR = ROOT / "engine"
CACHE_DIR = Path(tempfile.gettempdir()) / "mg-recipe-showcase-cache"


def ffprobe_media(path: Path) -> dict:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "stream=codec_type,codec_name,width,height,r_frame_rate,duration",
        "-show_entries",
        "format=duration",
        "-of",
        "json",
        str(path),
    ]
    raw = subprocess.check_output(cmd, text=True)
    data = json.loads(raw)
    vstream = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), None)
    astream = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    dur = float(data.get("format", {}).get("duration") or (vstream or {}).get("duration") or 10.0)
    return {
        "duration": dur,
        "width": int(vstream["width"]) if vstream else 720,
        "height": int(vstream["height"]) if vstream else 1280,
        "hasAudio": astream is not None,
    }


def extract_video_frames(video_path: Path, fps: int, scale_w: int = 720) -> tuple[Path, int, float]:
    stat = video_path.stat()
    key_raw = f"{video_path.resolve()}|{stat.st_size}|{stat.st_mtime_ns}|{fps}|{scale_w}"
    digest = hashlib.sha1(key_raw.encode("utf-8")).hexdigest()[:12]
    out_dir = CACHE_DIR / f"{video_path.stem}_{fps}fps_{digest}"
    meta_file = out_dir / "meta.json"

    if meta_file.exists():
        meta = json.loads(meta_file.read_text(encoding="utf-8"))
        if (out_dir / f"f_{meta['frameCount']:05d}.jpg").exists():
            return out_dir, int(meta["frameCount"]), float(meta["duration"])

    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    probe = ffprobe_media(video_path)
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(video_path),
        "-vf",
        f"fps={fps},scale={scale_w}:-2:flags=lanczos",
        "-q:v",
        "2",
        str(out_dir / "f_%05d.jpg"),
    ]
    subprocess.run(cmd, check=True)
    frames = sorted(out_dir.glob("f_*.jpg"))
    if not frames:
        raise RuntimeError(f"No frames extracted from {video_path}")
    meta = {
        "source": str(video_path.resolve()),
        "fps": fps,
        "frameCount": len(frames),
        "duration": probe["duration"],
        "width": probe["width"],
        "height": probe["height"],
    }
    meta_file.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return out_dir, len(frames), probe["duration"]


def resolve_path(base_dir: Path, rel_or_abs: str | None) -> Path | None:
    if not rel_or_abs:
        return None
    p = Path(rel_or_abs)
    if not p.is_absolute():
        p = (base_dir / p).resolve()
    if not p.exists():
        raise FileNotFoundError(f"Asset not found: {p}")
    return p


def build_runtime_spec(spec_path: Path, template_override: str | None, fps_override: int | None):
    raw = json.loads(spec_path.read_text(encoding="utf-8"))
    base_dir = spec_path.parent
    fps = int(fps_override or raw.get("fps") or 30)
    width = int(raw.get("width") or 1080)
    height = int(raw.get("height") or 1920)
    template = template_override or raw.get("template") or "bento_gold"

    allowed_files: dict[str, Path] = {}

    def register_asset(path_str: str | None, slot: str) -> str | None:
        if not path_str:
            return None
        p = resolve_path(base_dir, path_str)
        token = f"{slot}_{hashlib.sha1(str(p).encode('utf-8')).hexdigest()[:8]}{p.suffix.lower()}"
        allowed_files[token] = p
        return f"/__asset__/{token}"

    assets = dict(raw.get("assets") or {})
    video_file = resolve_path(base_dir, assets.get("video"))
    if not video_file:
        raise ValueError("spec.assets.video is required")
    audio_file = resolve_path(base_dir, assets.get("audio")) if assets.get("audio") else video_file

    frames_dir, frame_count, probed_dur = extract_video_frames(video_file, fps=fps, scale_w=720)
    duration = float(raw.get("duration") or probed_dur)

    # Localize image assets
    localized_assets = dict(assets)
    for k in ("product", "model", "background", "logo"):
        if localized_assets.get(k):
            localized_assets[k] = register_asset(localized_assets[k], k)

    localized_inputs = []
    if isinstance(raw.get("inputs"), list):
        for i, item in enumerate(raw["inputs"]):
            c = dict(item)
            if c.get("src"):
                c["src"] = register_asset(c["src"], f"input{i}")
            localized_inputs.append(c)

    runtime_spec = dict(raw)
    runtime_spec["template"] = template
    runtime_spec["fps"] = fps
    runtime_spec["width"] = width
    runtime_spec["height"] = height
    runtime_spec["duration"] = duration
    runtime_spec["assets"] = localized_assets
    if localized_inputs:
        runtime_spec["inputs"] = localized_inputs
    runtime_spec["videoMeta"] = {
        "fps": fps,
        "frameCount": frame_count,
        "duration": probed_dur,
        "framePattern": "/__frames__/f_{idx}.jpg",
    }

    return runtime_spec, allowed_files, frames_dir, audio_file


def make_handler(engine_dir: Path, allowed_files: dict[str, Path], frames_dir: Path):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass

        def translate_path(self, path):
            clean = urllib.parse.unquote(path.split("?", 1)[0])
            if clean.startswith("/__asset__/"):
                token = clean[len("/__asset__/") :]
                p = allowed_files.get(token)
                return str(p) if p else str(engine_dir / "__missing__")
            if clean.startswith("/__frames__/"):
                fname = clean[len("/__frames__/") :]
                if "/" in fname or "\\" in fname or ".." in fname:
                    return str(engine_dir / "__missing__")
                return str(frames_dir / fname)
            rel = clean.lstrip("/")
            return str(engine_dir / rel)

    return Handler


class ThreadedServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True
    request_queue_size = 128


def launch_browser(p):
    # Prefer system Chrome or Edge if Playwright's bundled shell isn't downloaded
    candidates = [
        {"channel": "chrome"},
        {"channel": "msedge"},
        {},
    ]
    last_err = None
    for kwargs in candidates:
        try:
            return p.chromium.launch(
                args=[
                    "--disable-web-security",
                    "--font-render-hinting=none",
                    "--disable-lcd-text",
                    "--enable-gpu-rasterization",
                    "--ignore-gpu-blocklist",
                ],
                **kwargs,
            )
        except Exception as e:
            last_err = e
    raise last_err


def main():
    ap = argparse.ArgumentParser(description="Render MG Recipe Showcase/Tutorial videos and stills")
    ap.add_argument("--spec", required=True, help="Path to project spec.json")
    ap.add_argument("--template", help="Override template: bento_gold | editorial_paper | studio_pipeline")
    ap.add_argument("--out", help="Output MP4 path (or directory when --stills is used)")
    ap.add_argument("--stills", help="Comma-separated timestamps in seconds (e.g. 0.5,4.2,7.5,11.0)")
    ap.add_argument("--fps", type=int, help="Override FPS (default 30)")
    ap.add_argument("--crf", type=int, default=16, help="x264 CRF quality (lower=better, default 16)")
    ap.add_argument("--no-audio", action="store_true", help="Export silent video")
    ap.add_argument("--audit", action="store_true", help="Run DOM layout overflow/overlap audit")
    args = ap.parse_args()

    if not args.out and not args.audit:
        ap.error("--out is required unless --audit is specified")

    spec_path = Path(args.spec).resolve()
    runtime_spec, allowed_files, frames_dir, audio_file = build_runtime_spec(
        spec_path, args.template, args.fps
    )

    width = runtime_spec["width"]
    height = runtime_spec["height"]
    fps = runtime_spec["fps"]
    duration = runtime_spec["duration"]
    template = runtime_spec["template"]

    handler_cls = make_handler(ENGINE_DIR, allowed_files, frames_dir)
    srv = ThreadedServer(("127.0.0.1", 0), handler_cls)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    errors = []
    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.on(
                "console",
                lambda m: (
                    print(f"[browser:{m.type}] {m.text}", flush=True)
                    if m.type in ("error", "warning")
                    else None,
                    errors.append(m.text) if m.type == "error" else None,
                ),
            )
            page.on("pageerror", lambda e: (print(f"[pageerror] {e}", flush=True), errors.append(str(e))))

            page.add_init_script(f"window.RECIPE_SPEC = {json.dumps(runtime_spec, ensure_ascii=False)};")
            page.goto(f"http://127.0.0.1:{port}/index.html?render=1", wait_until="load")
            page.wait_for_function("window.__ready === true || !!window.__bootError", timeout=60000)
            boot_err = page.evaluate("window.__bootError || null")
            if boot_err:
                raise RuntimeError(f"Template boot failed: {boot_err}")

            if args.audit:
                sample_times = [0.2, 1.5, 4.2, 7.2, max(0.0, duration - 1.0)]
                issues = []
                for t in sample_times:
                    t_clamped = min(duration - 0.05, max(0.0, t))
                    page.evaluate("async (t) => { await window.prepare(t); window.renderFrame(t); }", t_clamped)
                    res = page.evaluate("() => window.auditLayout ? window.auditLayout() : { issues: [] }")
                    for iss in res.get("issues", []):
                        issues.append({"t": round(t_clamped, 2), **iss})
                print(json.dumps({"template": template, "issues": issues}, ensure_ascii=False, indent=2))
                browser.close()
                sys.exit(1 if issues else 0)

            if args.stills:
                out_dir = Path(args.out)
                out_dir.mkdir(parents=True, exist_ok=True)
                for raw_t in args.stills.split(","):
                    t_val = float(raw_t.strip())
                    page.evaluate("async (t) => { await window.prepare(t); window.renderFrame(t); }", t_val)
                    out_png = out_dir / f"{template}_t{t_val:05.2f}.png"
                    page.screenshot(path=str(out_png), type="png")
                    print(f"still -> {out_png}", flush=True)
            else:
                out_path = Path(args.out).resolve()
                out_path.parent.mkdir(parents=True, exist_ok=True)
                raw_vid = out_path if args.no_audio else out_path.with_suffix(".noaudio.mp4")

                ff_cmd = [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-f",
                    "image2pipe",
                    "-framerate",
                    str(fps),
                    "-vcodec",
                    "mjpeg",
                    "-i",
                    "-",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "medium",
                    "-crf",
                    str(args.crf),
                    "-pix_fmt",
                    "yuv420p",
                    "-movflags",
                    "+faststart",
                    str(raw_vid),
                ]
                proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)
                total_frames = int(round(duration * fps))
                t0_wall = time.time()
                for i in range(total_frames):
                    t_val = i / fps
                    page.evaluate("async (t) => { await window.prepare(t); window.renderFrame(t); }", t_val)
                    frame_bytes = page.screenshot(type="jpeg", quality=94)
                    proc.stdin.write(frame_bytes)
                    if i % 60 == 0 or i == total_frames - 1:
                        elapsed = time.time() - t0_wall
                        print(f"[{template}] {i+1}/{total_frames} frames ({elapsed:.1f}s)", flush=True)

                proc.stdin.close()
                ret = proc.wait()
                if ret != 0:
                    raise RuntimeError(f"ffmpeg exited with code {ret}")

                if not args.no_audio and audio_file and ffprobe_media(audio_file).get("hasAudio"):
                    mux_cmd = [
                        "ffmpeg",
                        "-y",
                        "-v",
                        "error",
                        "-i",
                        str(raw_vid),
                        "-i",
                        str(audio_file),
                        "-map",
                        "0:v:0",
                        "-map",
                        "1:a:0",
                        "-c:v",
                        "copy",
                        "-c:a",
                        "aac",
                        "-b:a",
                        "192k",
                        "-shortest",
                        "-movflags",
                        "+faststart",
                        str(out_path),
                    ]
                    subprocess.run(mux_cmd, check=True)
                    raw_vid.unlink(missing_ok=True)
                elif raw_vid != out_path:
                    shutil.move(str(raw_vid), str(out_path))

                print(f"done -> {out_path}", flush=True)

            browser.close()
    finally:
        srv.shutdown()
        srv.server_close()

    if errors:
        raise SystemExit(f"Browser reported {len(errors)} error(s)")


if __name__ == "__main__":
    main()
