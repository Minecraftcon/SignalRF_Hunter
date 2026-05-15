#!/usr/bin/env python3
from __future__ import annotations

import os
import pathlib
import sys


ROOT = pathlib.Path(__file__).resolve().parent
VENV_PYTHON = ROOT / ".venv" / "bin" / "python"


def ensure_local_runtime() -> None:
    current = pathlib.Path(sys.executable).resolve()
    if VENV_PYTHON.exists() and current != VENV_PYTHON.resolve():
        os.execv(str(VENV_PYTHON), [str(VENV_PYTHON), str(ROOT / "upscale_service.py")])


def main() -> int:
    ensure_local_runtime()
    from upscale_service import main as service_main

    return service_main()


if __name__ == "__main__":
    raise SystemExit(main())
