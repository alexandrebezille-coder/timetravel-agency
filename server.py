#!/usr/bin/env python3
"""Serveur local pour prévisualiser le site.  Lancez :  python3 server.py
Puis ouvrez http://127.0.0.1:8000 dans votre navigateur."""
import functools
import http.server
import os
import socketserver

DIRECTORY = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8000"))

Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=DIRECTORY)
socketserver.TCPServer.allow_reuse_address = True

with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    print(f"TimeTravel Agency — http://127.0.0.1:{PORT}  (Ctrl+C pour arrêter)")
    httpd.serve_forever()
