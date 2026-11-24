"""本機預覽伺服器：python3 serve.py [port]  （預設 8791）"""
import sys, os, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def log_message(self, *a): pass
class S(ThreadingHTTPServer):
    request_queue_size = 256
    daemon_threads = True
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
root = os.path.dirname(os.path.abspath(__file__))
print(f'serving {root} on http://localhost:{port}', flush=True)
S(('', port), functools.partial(H, directory=root)).serve_forever()
