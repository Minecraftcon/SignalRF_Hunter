#!/usr/bin/env python3
from __future__ import annotations

import json
import pathlib
import sys
import urllib.request


ROOT = pathlib.Path(__file__).resolve().parent
CONFIG_PATH = ROOT / "config.json"


def load_config() -> dict:
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def ensure_dir(path: pathlib.Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def download_file(url: str, target: pathlib.Path) -> None:
    print(f"downloading -> {url}")
    with urllib.request.urlopen(url) as response:
        target.write_bytes(response.read())
    print(f"saved -> {target}")


def main() -> int:
    config = load_config()
    models_dir = ROOT / config["paths"]["models_dir"]
    ensure_dir(models_dir)

    fetched = 0
    for name, model in config["models"].items():
        url = model.get("download_url")
        filename = model.get("file")
        if not url or not filename:
            print(f"skip -> {name} (no direct download configured)")
            continue

        target = models_dir / filename
        if target.exists():
            print(f"exists -> {target}")
            continue

        try:
            download_file(url, target)
            fetched += 1
        except Exception as error:  # noqa: BLE001
            print(f"failed -> {name}: {error}", file=sys.stderr)

    print(f"done -> fetched {fetched} model(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
