#!/usr/bin/env python3
"""dev static server for metapoiesis terminal (driver dev_service).
serves dist/ only; token + healthz are files in dist."""
import argparse
import functools
import http.server

parser = argparse.ArgumentParser()
parser.add_argument('--root', required=True)
parser.add_argument('--port', type=int, default=8123)
args = parser.parse_args()

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] in ('/healthz', '/health'):
            body = b'{"ok": true, "service": "metapoiesis", "slice": "stage0-slice1", "channel": "dev"}'
            self.send_response(200)
            self.send_header('content-type', 'application/json')
            self.send_header('content-length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

handler = functools.partial(Handler, directory=args.root)
http.server.ThreadingHTTPServer(('127.0.0.1', args.port), handler).serve_forever()
