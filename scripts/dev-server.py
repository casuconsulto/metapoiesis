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

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=args.root)
http.server.ThreadingHTTPServer(('127.0.0.1', args.port), handler).serve_forever()
