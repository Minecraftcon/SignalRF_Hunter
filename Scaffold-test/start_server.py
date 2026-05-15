#!/usr/bin/env python3
import argparse
import os
import signal
import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser
subprocess.run([ 'killall', '-9', 'node' ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "4173"))
URL = f"http://127.0.0.1:{PORT}"
PID_FILE = os.path.join(ROOT, ".server.pid")
LOG_FILE = os.path.join(ROOT, ".server.log")
RUNTIME_LOG_FILE = os.path.join(ROOT, "runtime.log")
VERBOSE = 0


def debug(level, message):
    if VERBOSE >= level:
        print(f"[debug v{level}] {message}")


def is_port_open():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.5)
        open_now = sock.connect_ex(("127.0.0.1", PORT)) == 0
        debug(3, f"port check {PORT} -> {'open' if open_now else 'closed'}")
        return open_now


def is_server_ready():
    try:
        with urllib.request.urlopen(f"{URL}/index.html", timeout=1) as response:
            debug(3, f"readiness probe -> HTTP {response.status}")
            return response.status == 200
    except Exception as exc:
        debug(3, f"readiness probe failed -> {exc}")
        return False


def wait_ready(timeout=12.0):
    deadline = time.time() + timeout
    debug(2, f"waiting for readiness up to {timeout:.1f}s")
    while time.time() < deadline:
        if is_server_ready():
            debug(2, "server became ready")
            return True
        time.sleep(0.2)
    debug(1, "server readiness wait timed out")
    return False


def read_pid():
    try:
        with open(PID_FILE, "r", encoding="utf-8") as handle:
            pid = int(handle.read().strip())
            debug(3, f"read pid file -> {pid}")
            return pid
    except Exception:
        debug(3, "no readable pid file")
        return None


def pid_is_running(pid):
    if not pid:
        return False
    try:
        os.kill(pid, 0)
        debug(3, f"pid {pid} is running")
        return True
    except OSError:
        debug(3, f"pid {pid} is not running")
        return False


def remove_pid_file():
    try:
        os.remove(PID_FILE)
        debug(3, "removed pid file")
    except FileNotFoundError:
        pass


def stop_known_server():
    pid = read_pid()
    if not pid_is_running(pid):
        remove_pid_file()
        return
    debug(1, f"stopping tracked server pid {pid}")
    try:
        os.kill(pid, signal.SIGTERM)
    except OSError:
        remove_pid_file()
        return

    deadline = time.time() + 2
    while time.time() < deadline:
        if not pid_is_running(pid):
            remove_pid_file()
            return
        time.sleep(0.1)

    try:
        os.kill(pid, signal.SIGKILL)
        debug(1, f"force-killed tracked server pid {pid}")
    except OSError:
        pass
    remove_pid_file()


def open_browser():
    try:
        debug(2, f"opening browser with xdg-open -> {URL}")
        subprocess.Popen(["xdg-open", URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        debug(2, f"xdg-open failed, falling back to webbrowser -> {URL}")
        webbrowser.open(URL)


def start_server():
    node = os.environ.get("NODE", "node")
    with open(LOG_FILE, "w", encoding="utf-8"):
        pass
    with open(RUNTIME_LOG_FILE, "w", encoding="utf-8"):
        pass
    log_handle = open(LOG_FILE, "a", encoding="utf-8")
    debug(1, f"starting node server with {node} in {ROOT}")
    debug(2, f"server log -> {LOG_FILE}")
    debug(2, f"runtime log -> {RUNTIME_LOG_FILE}")
    proc = subprocess.Popen(
        [node, "server.js"],
        cwd=ROOT,
        stdout=log_handle,
        stderr=subprocess.STDOUT,
        start_new_session=True,
    )
    with open(PID_FILE, "w", encoding="utf-8") as handle:
        handle.write(f"{proc.pid}\n")
    debug(1, f"spawned server pid {proc.pid}")
    return proc


def parse_args():
    parser = argparse.ArgumentParser(description="Start the Signal Hunt scaffold server")
    parser.add_argument("-v", "--verbose", action="count", default=0, help="increase launcher debug output; use -vvv for full debugging")
    return parser.parse_args()


def main():
    global VERBOSE
    args = parse_args()
    VERBOSE = args.verbose
    debug(1, f"root -> {ROOT}")
    debug(1, f"url -> {URL}")
    debug(2, f"pid file -> {PID_FILE}")
    debug(2, f"log file -> {LOG_FILE}")

    if is_server_ready():
        print(f"Scaffold server already running at {URL}")
        open_browser()
        return

    if is_port_open():
        stop_known_server()
        time.sleep(0.2)
        if is_port_open():
            print(f"Port {PORT} is busy with another process", file=sys.stderr)
            sys.exit(1)

    proc = start_server()
    if not wait_ready():
        print(f"Scaffold server failed to come up at {URL}", file=sys.stderr)
        debug(1, f"startup failed, inspect log -> {LOG_FILE}")
        if pid_is_running(proc.pid):
            try:
                os.kill(proc.pid, signal.SIGTERM)
            except OSError:
                pass
        remove_pid_file()
        sys.exit(1)

    print(f"Scaffold server running at {URL}")
    open_browser()


if __name__ == "__main__":
    main()
