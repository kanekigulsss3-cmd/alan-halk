"""Local-only preview server by default; optional LAN mode for trusted devices."""
import argparse
import functools
import http.server
import pathlib
import socket

def main():
    parser = argparse.ArgumentParser(description="Алан халкъ 3.1 — тестовый сервер")
    parser.add_argument("--lan", action="store_true", help="Allow access on a trusted local network")
    parser.add_argument("--port", type=int, default=8767)
    args = parser.parse_args()
    root = pathlib.Path(__file__).resolve().parent
    if not (root / "app" / "index.html").is_file():
        parser.error("Extract the entire test archive before running.")
    host = "0.0.0.0" if args.lan else "127.0.0.1"
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    with http.server.ThreadingHTTPServer((host, args.port), handler) as server:
        print(f"Open http://127.0.0.1:{args.port}/", flush=True)
        if args.lan:
            print("LAN enabled. Use the computer's local IPv4 address on a trusted network; no router port forwarding.", flush=True)
            try:
                for address in sorted({a[4][0] for a in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)}):
                    if not address.startswith("127."):
                        print(f"http://{address}:{args.port}/", flush=True)
            except OSError:
                pass
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()
