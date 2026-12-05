#!/usr/bin/env python3
"""Launch the local loopback-only Math Coach interface."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys
import threading
import webbrowser


SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from math_coach.engine import MathCoachEngine  # noqa: E402
from math_coach.server import MathCoachHTTPServer  # noqa: E402


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Launch the local Math Coach harness")
    parser.add_argument("--db", type=Path, help="Override the local SQLite database path")
    parser.add_argument("--port", type=int, default=0, help="Loopback port; 0 chooses a random port")
    parser.add_argument("--no-browser", action="store_true", help="Do not open the browser automatically")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if not 0 <= args.port <= 65535:
        raise SystemExit("--port must be between 0 and 65535")
    engine = MathCoachEngine(db_path=args.db)
    assets_dir = SCRIPT_DIR.parent / "assets"
    server = MathCoachHTTPServer(engine, port=args.port, assets_dir=assets_dir)
    url = (
        f"{server.base_url}/manager/"
        f"#token={server.manager_token}&role=manager"
    )
    print("Math Coach 已在本机启动。关闭此终端即可停止服务。", flush=True)
    database_path = getattr(engine.db, "path", None)
    print(f"数据库：{database_path if database_path is not None else ':memory:'}", flush=True)
    print(f"管理者控制面：{url}", flush=True)
    if not args.no_browser:
        threading.Timer(0.15, lambda: webbrowser.open(url, new=2)).start()
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        close = getattr(engine, "close", None)
        if callable(close):
            close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
