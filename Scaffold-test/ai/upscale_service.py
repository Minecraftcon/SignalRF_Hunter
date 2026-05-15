#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import json
import pathlib
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from PIL import Image
import numpy as np

try:
    import cv2  # type: ignore
except Exception:  # noqa: BLE001
    cv2 = None


ROOT = pathlib.Path(__file__).resolve().parent
CONFIG_PATH = ROOT / "config.json"


def load_config() -> dict[str, Any]:
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


CONFIG = load_config()
PATHS = CONFIG["paths"]
MODELS = CONFIG["models"]
DEFAULT_MODEL = CONFIG["defaults"]["model"]
FALLBACK_MODE = CONFIG["defaults"]["fallback"]
JPEG_QUALITY = int(CONFIG["defaults"]["jpeg_quality"])
CACHE_DIR = ROOT / PATHS["cache_dir"]
OUTPUT_DIR = ROOT / PATHS["output_dir"]
MODELS_DIR = ROOT / PATHS["models_dir"]


def ensure_dirs() -> None:
    for directory in (CACHE_DIR, OUTPUT_DIR, MODELS_DIR):
        directory.mkdir(parents=True, exist_ok=True)


def json_response(handler: BaseHTTPRequestHandler, status: int, payload: dict[str, Any]) -> None:
    raw = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(raw)))
    handler.end_headers()
    handler.wfile.write(raw)


def make_cache_name(input_path: pathlib.Path, model_name: str, cache_key: str | None) -> str:
    source = f"{input_path.resolve()}::{input_path.stat().st_mtime_ns}::{model_name}::{cache_key or ''}"
    return hashlib.sha256(source.encode("utf-8")).hexdigest()[:24]


def bicubic_upscale(image_path: pathlib.Path, scale: int, output_path: pathlib.Path) -> dict[str, Any]:
    image = Image.open(image_path).convert("RGB")
    upscaled = image.resize((image.width * scale, image.height * scale), Image.Resampling.BICUBIC)
    upscaled.save(output_path, format="JPEG", quality=JPEG_QUALITY)
    return {
        "backend": "bicubic_fallback",
        "scale": scale,
    }


def opencv_dnn_upscale(image_path: pathlib.Path, model_name: str, output_path: pathlib.Path) -> dict[str, Any]:
    if cv2 is None or not hasattr(cv2, "dnn_superres"):
        raise RuntimeError("opencv dnn_superres unavailable")

    model = MODELS[model_name]
    model_path = MODELS_DIR / model["file"]
    if not model_path.exists():
        raise FileNotFoundError(f"model file missing: {model_path}")

    image = cv2.imread(str(image_path), cv2.IMREAD_COLOR)
    if image is None:
        raise RuntimeError(f"unable to read input image: {image_path}")

    sr = cv2.dnn_superres.DnnSuperResImpl_create()
    sr.readModel(str(model_path))
    sr.setModel(model["opencv_name"], int(model["scale"]))
    result = sr.upsample(image)
    ok = cv2.imwrite(str(output_path), result, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
    if not ok:
        raise RuntimeError(f"unable to write output image: {output_path}")

    return {
        "backend": "opencv_dnn_superres",
        "scale": int(model["scale"]),
        "model_path": str(model_path),
    }


def upscale_image(input_path: str, model_name: str | None, cache_key: str | None) -> dict[str, Any]:
    ensure_dirs()
    chosen_model = model_name or DEFAULT_MODEL
    if chosen_model not in MODELS:
        raise KeyError(f"unknown model: {chosen_model}")

    source = pathlib.Path(input_path).expanduser().resolve()
    if not source.exists() or not source.is_file():
        raise FileNotFoundError(f"input image not found: {source}")

    target_name = make_cache_name(source, chosen_model, cache_key)
    output_path = OUTPUT_DIR / f"{target_name}.jpg"
    if output_path.exists():
        return {
            "cached": True,
            "model": chosen_model,
            "output_path": str(output_path),
            "backend": "cache_hit",
        }

    model = MODELS[chosen_model]
    try:
        if model.get("engine") == "opencv_dnn_superres":
            result = opencv_dnn_upscale(source, chosen_model, output_path)
        else:
            raise RuntimeError(f"engine not implemented: {model.get('engine')}")
    except Exception as error:  # noqa: BLE001
        if FALLBACK_MODE != "bicubic":
            raise
        scale = int(model.get("scale", 2))
        result = bicubic_upscale(source, scale, output_path)
        result["fallback_reason"] = str(error)

    return {
        "cached": False,
        "model": chosen_model,
        "output_path": str(output_path),
        **result,
    }


def stitch_tiles_to_canvas(tiles: list[dict[str, Any]], tile_size: int) -> tuple[Image.Image, int, int]:
    xs = sorted({int(tile["x"]) for tile in tiles})
    ys = sorted({int(tile["y"]) for tile in tiles})
    x_index = {value: idx for idx, value in enumerate(xs)}
    y_index = {value: idx for idx, value in enumerate(ys)}
    canvas = Image.new("RGB", (max(1, len(xs) * tile_size), max(1, len(ys) * tile_size)))
    for tile in tiles:
      image = Image.open(pathlib.Path(str(tile["path"]))).convert("RGB")
      if image.size != (tile_size, tile_size):
          image = image.resize((tile_size, tile_size), Image.Resampling.BILINEAR)
      canvas.paste(image, (x_index[int(tile["x"])] * tile_size, y_index[int(tile["y"])] * tile_size))
    return canvas, len(xs), len(ys)


def detect_lines_from_tiles(tiles: list[dict[str, Any]], tile_size: int, cache_key: str | None) -> dict[str, Any]:
    ensure_dirs()
    if cv2 is None:
        raise RuntimeError("opencv unavailable for line detection")
    if not tiles:
        raise ValueError("tiles are required")

    canvas, columns, rows = stitch_tiles_to_canvas(tiles, tile_size)
    cache_name = make_cache_name(pathlib.Path(str(tiles[0]["path"])), "line_detect", cache_key)
    montage_path = OUTPUT_DIR / f"{cache_name}-montage.jpg"
    canvas.save(montage_path, format="JPEG", quality=JPEG_QUALITY)

    image = cv2.imread(str(montage_path), cv2.IMREAD_COLOR)
    if image is None:
        raise RuntimeError("unable to read stitched montage")
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
    contrast_gray = clahe.apply(gray)
    blurred = cv2.GaussianBlur(contrast_gray, (5, 5), 0)
    global_mean = float(gray.mean())
    global_std = float(gray.std())
    canny_low = int(max(24, min(110, (global_mean * 0.58) + (global_std * 0.12))))
    canny_high = int(max(canny_low + 36, min(220, (global_mean * 1.18) + (global_std * 0.48))))
    edges = cv2.Canny(blurred, canny_low, canny_high, apertureSize=3)
    min_dimension = min(gray.shape[0], gray.shape[1])
    min_line = max(24, int(min_dimension * 0.08))
    max_gap = max(8, int(min_dimension * 0.02))
    hough_threshold = max(24, int(28 + (global_std * 0.22)))
    raw_lines = cv2.HoughLinesP(
        edges,
        rho=1,
        theta=(3.141592653589793 / 180.0),
        threshold=hough_threshold,
        minLineLength=min_line,
        maxLineGap=max_gap,
    )

    legacy_blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    legacy_edges = cv2.Canny(legacy_blurred, 60, 180, apertureSize=3)
    legacy_raw_lines = cv2.HoughLinesP(
        legacy_edges,
        rho=1,
        theta=(3.141592653589793 / 180.0),
        threshold=40,
        minLineLength=min_line,
        maxLineGap=max_gap,
    )
    lsd_lines = None
    if hasattr(cv2, "createLineSegmentDetector"):
        detector = cv2.createLineSegmentDetector()
        detected = detector.detect(legacy_blurred)[0]
        if detected is not None:
            lsd_lines = [
                np.array([[int(round(x1)), int(round(y1)), int(round(x2)), int(round(y2))]], dtype=np.int32)
                for [[x1, y1, x2, y2]] in detected
                if (((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5) >= min_line
            ]

    all_candidates: list[dict[str, Any]] = []

    def collect_segments(lines: Any, strictness: float) -> list[dict[str, Any]]:
        accepted: list[dict[str, Any]] = []
        if lines is None:
            return accepted
        for line in lines:
            x1, y1, x2, y2 = [int(value) for value in line[0]]
            length = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
            if length < min_line:
                continue
            line_thickness = max(2, min(4, int(round(length / 90.0))))
            ring_thickness = line_thickness + max(3, min(8, int(round(length / 55.0))))
            line_mask = np.zeros((gray.shape[0], gray.shape[1]), dtype=np.uint8)
            ring_mask = np.zeros((gray.shape[0], gray.shape[1]), dtype=np.uint8)
            cv2.line(line_mask, (x1, y1), (x2, y2), 255, thickness=line_thickness)
            cv2.line(ring_mask, (x1, y1), (x2, y2), 255, thickness=ring_thickness)
            surround_mask = cv2.bitwise_and(ring_mask, cv2.bitwise_not(line_mask))
            line_pixels = image[line_mask > 0]
            surround_pixels = image[surround_mask > 0]
            if line_pixels.size == 0 or surround_pixels.size == 0:
                continue
            line_brightness = float(gray[line_mask > 0].mean())
            surround_brightness = float(gray[surround_mask > 0].mean())
            contrast = line_brightness - surround_brightness
            line_chroma = float((line_pixels.max(axis=1) - line_pixels.min(axis=1)).mean())
            line_whiteness = line_brightness - (line_chroma * 0.68)
            local_shadow = max(0.0, global_mean - surround_brightness)
            adaptive_contrast_floor = max(2.6, ((global_std * 0.14) - (local_shadow * 0.04)) * strictness)
            adaptive_brightness_floor = max(62.0, global_mean + (global_std * 0.04 * strictness) - (local_shadow * 0.24))
            if contrast < adaptive_contrast_floor:
                continue
            if line_brightness < adaptive_brightness_floor:
                continue
            whiteness_gain = line_whiteness - surround_brightness
            candidate_payload = {
                "x1": x1,
                "y1": y1,
                "x2": x2,
                "y2": y2,
                "length": length,
                "brightness": round(line_brightness, 2),
                "surround_brightness": round(surround_brightness, 2),
                "contrast": round(contrast, 2),
                "whiteness": round(line_whiteness, 2),
                "whiteness_gain": round(whiteness_gain, 2),
            }
            all_candidates.append(candidate_payload)
            if whiteness_gain < max(1.5, adaptive_contrast_floor * 0.34):
                continue
            confidence_score = (
                (contrast * 1.35)
                + max(0.0, whiteness_gain * 1.05)
                + max(0.0, line_brightness - adaptive_brightness_floor)
                - max(0.0, line_chroma - 34.0) * 0.85
                + min(18.0, local_shadow * 0.28)
            )
            if confidence_score >= 46:
                confidence = "strong"
            elif confidence_score >= 28:
                confidence = "medium"
            else:
                confidence = "weak"
            accepted.append({
                **candidate_payload,
                "confidence": confidence,
                "confidence_score": round(confidence_score, 2),
            })
        return accepted

    segments = collect_segments(raw_lines, 1.0)
    relaxed_pass_used = False
    if not segments:
        segments = collect_segments(raw_lines, 0.45)
        relaxed_pass_used = bool(segments)
    if not segments:
        segments = collect_segments(legacy_raw_lines, 0.38)
        relaxed_pass_used = bool(segments)
    if not segments:
        segments = collect_segments(lsd_lines, 0.32)
        relaxed_pass_used = bool(segments)
    if not segments and all_candidates:
        salvage = sorted(
            [
                {
                    **candidate,
                    "confidence_score": round(
                        (float(candidate["contrast"]) * 1.18)
                        + (float(candidate["whiteness_gain"]) * 0.96)
                        + max(0.0, float(candidate["brightness"]) - global_mean),
                        2,
                    ),
                }
                for candidate in all_candidates
                if float(candidate["contrast"]) > -2.0 and float(candidate["whiteness_gain"]) > -3.0
            ],
            key=lambda candidate: candidate["confidence_score"],
            reverse=True,
        )[:8]
        if salvage:
            relaxed_pass_used = True
            for candidate in salvage:
                if candidate["confidence_score"] >= 18:
                    confidence = "medium"
                else:
                    confidence = "weak"
                segments.append({
                    **candidate,
                    "confidence": confidence,
                })

    return {
        "montage_path": str(montage_path),
        "width": int(gray.shape[1]),
        "height": int(gray.shape[0]),
        "tile_columns": columns,
        "tile_rows": rows,
        "adaptive": {
            "global_mean": round(global_mean, 2),
            "global_std": round(global_std, 2),
            "canny_low": canny_low,
            "canny_high": canny_high,
            "hough_threshold": hough_threshold,
            "relaxed_pass_used": relaxed_pass_used,
        },
        "segments": segments,
    }


class UpscaleHandler(BaseHTTPRequestHandler):
    server_version = "LocalUpscaleAI/0.1"

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            json_response(self, HTTPStatus.OK, {
                "ok": True,
                "service": "local-upscale-ai",
                "default_model": DEFAULT_MODEL,
                "models": sorted(MODELS.keys()),
            })
            return

        json_response(self, HTTPStatus.NOT_FOUND, {"ok": False, "error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path not in {"/api/upscale", "/api/detect-lines"}:
            json_response(self, HTTPStatus.NOT_FOUND, {"ok": False, "error": "not found"})
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(content_length)
        try:
            payload = json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError:
            json_response(self, HTTPStatus.BAD_REQUEST, {"ok": False, "error": "invalid json"})
            return

        try:
            if self.path == "/api/upscale":
                input_path = payload.get("input_path")
                model_name = payload.get("model")
                cache_key = payload.get("cache_key")
                if not input_path:
                    json_response(self, HTTPStatus.BAD_REQUEST, {"ok": False, "error": "input_path is required"})
                    return
                result = upscale_image(str(input_path), model_name, cache_key)
            else:
                tiles = payload.get("tiles") or []
                tile_size = int(payload.get("tile_size") or 256)
                cache_key = payload.get("cache_key")
                result = detect_lines_from_tiles(tiles, tile_size, cache_key)
        except Exception as error:  # noqa: BLE001
            json_response(self, HTTPStatus.INTERNAL_SERVER_ERROR, {"ok": False, "error": str(error)})
            return

        json_response(self, HTTPStatus.OK, {"ok": True, **result})

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A003
        return


def main() -> int:
    ensure_dirs()
    host = CONFIG["service"]["host"]
    port = int(CONFIG["service"]["port"])
    server = ThreadingHTTPServer((host, port), UpscaleHandler)
    print(f"Local AI upscale service running at http://{host}:{port}")
    print(f"default model -> {DEFAULT_MODEL}")
    server.serve_forever()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
