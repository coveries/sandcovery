import base64
import json
import os
import select
import signal
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

PING_SECONDS = 10
PIPE_BYTES = 65536
PORT = 8080
DASH_NAMES = {"IFS", "OLDPWD", "OPTIND", "PPID", "PWD"}

ENVIRONMENT = {
    name: value
    for name, value in os.environ.items()
    if not name.startswith(("CODESPACE", "GITHUB_", "GIT_"))
}


def discard(stream):
    while stream.read1(PIPE_BYTES):
        pass


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def answer(self, status, body=b""):
        self.send_response(status)
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def file(self):
        return Path(parse_qs(urlsplit(self.path).query)["path"][0])

    def do_GET(self):
        if urlsplit(self.path).path == "/health":
            self.answer(200, b"ok")
            return
        try:
            source = self.file().open("rb")
        except OSError as error:
            self.answer(
                404 if isinstance(error, FileNotFoundError) else 400,
                str(error).encode(),
            )
            return
        with source:
            self.send_response(200)
            self.send_header("content-type", "application/octet-stream")
            self.send_header("transfer-encoding", "chunked")
            self.end_headers()
            while chunk := source.read(PIPE_BYTES):
                self.write(chunk)
            self.write(b"")

    def do_PUT(self):
        left = int(self.headers["content-length"])
        try:
            self.file().parent.mkdir(parents=True, exist_ok=True)
            with self.file().open("wb") as target:
                while left > 0:
                    chunk = self.rfile.read(min(left, PIPE_BYTES))
                    if not chunk:
                        raise ConnectionError("the upload ended early")
                    target.write(chunk)
                    left -= len(chunk)
        except OSError as error:
            self.close_connection = True
            self.answer(400, str(error).encode())
            return
        self.answer(204)

    def write(self, chunk):
        self.wfile.write(b"%x\r\n%s\r\n" % (len(chunk), chunk))
        self.wfile.flush()

    def event(self, **fields):
        self.write(json.dumps(fields).encode() + b"\n")

    def do_POST(self):
        request = json.loads(self.rfile.read(int(self.headers["content-length"])))
        refused = sorted(DASH_NAMES & request["env"].keys())
        if refused:
            self.close_connection = True
            self.answer(
                400,
                (
                    f"can't set {', '.join(refused)}, because its shell sets such "
                    "names itself. Leave them out or rename them"
                ).encode(),
            )
            return
        process = subprocess.Popen(
            ["/bin/sh", "-c", request["command"]],
            cwd=Path.home(),
            env=ENVIRONMENT | request["env"],
            start_new_session=True,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        streams = {process.stdout: "stdout", process.stderr: "stderr"}
        self.send_response(200)
        self.send_header("content-type", "application/x-ndjson")
        self.send_header("transfer-encoding", "chunked")
        self.end_headers()
        with open(os.pidfd_open(process.pid), "rb", buffering=0) as exited:
            try:
                self.event(type="ping")
                ended = False
                while not ended:
                    ready = select.select([exited, *streams], [], [], PING_SECONDS)[0]
                    ended = exited in ready
                    if ended:
                        ready = select.select(streams, [], [], 0)[0]
                    elif not ready:
                        self.event(type="ping")
                    for stream in ready:
                        if chunk := os.read(stream.fileno(), PIPE_BYTES):
                            self.event(
                                type=streams[stream],
                                data=base64.b64encode(chunk).decode(),
                            )
                        else:
                            del streams[stream]
                code = process.wait()
                self.event(type="exit", code=code if code >= 0 else 128 - code)
                self.write(b"")
            except OSError:
                self.close_connection = True
                os.killpg(process.pid, signal.SIGKILL)
                process.wait()
        for stream in streams:
            threading.Thread(target=discard, args=(stream,), daemon=True).start()


ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
