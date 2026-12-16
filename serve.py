#!/usr/bin/env python3
"""Local dev server with cleanUrls support (matching Vercel)."""
import functools
import http.server
import os
import sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
root = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # Support Vercel-style cleanUrls (e.g. /app -> /app.html, /ai -> /ai.html)
        path_only, _, query = self.path.partition("?")
        if path_only != "/" and not os.path.splitext(path_only)[1]:
            candidate = os.path.join(root, path_only.lstrip("/") + ".html")
            if os.path.isfile(candidate):
                self.path = path_only + ".html" + (f"?{query}" if query else "")
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    # 預設佇列只有 5，app.html 一次要 40 多個檔案，超過的連線會被重設（ERR_CONNECTION_RESET）
    request_queue_size = 128


print(f"serving {root} on http://localhost:{port}")
Server(("", port), functools.partial(Handler, directory=root)).serve_forever()
