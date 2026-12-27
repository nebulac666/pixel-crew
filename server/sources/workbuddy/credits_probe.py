#!/usr/bin/env python3
"""只读查询 WorkBuddy 账户积分余量。

借用本机已登录的 WorkBuddy 桌面端 WBIPC 通道，不读取、不存储、不输出任何 token 或 cookie。
仅输出一行 JSON：{"ok": true, "remaining": 672.84} 或 {"ok": false, "error": "..."}。
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import socket
import struct
import sys
import time
from pathlib import Path

EP_PATH = Path.home() / ".workbuddy" / "wbipc" / "endpoint.json"
PROTOCOL = 1
TIMEOUT_S = 8.0
API_PATH = "/billing/meter/get-user-resource-summary"


def ticket_id(ticket: str) -> str:
    return hashlib.sha256(ticket.encode("utf-8")).hexdigest()[:16]


def _encode(role: str, t: dict) -> bytes:
    parts = [
        "wbipc-s" if role == "server" else "wbipc-c",
        str(t["protocol"]), t["endpoint"], t["clientNonce"], t["serverNonce"],
    ]
    chunks = []
    for p in parts:
        b = p.encode("utf-8")
        chunks.append(struct.pack(">I", len(b)))
        chunks.append(b)
    return b"".join(chunks)


def _proof(ticket: str, role: str, t: dict) -> str:
    return base64.urlsafe_b64encode(
        hmac.new(ticket.encode("utf-8"), _encode(role, t), hashlib.sha256).digest()
    ).decode("ascii").rstrip("=")


class Client:
    def __init__(self) -> None:
        ep = json.loads(EP_PATH.read_text(encoding="utf-8"))
        self.endpoint = ep["endpoint"]
        self.ticket = ep["ticket"]
        self._buf = b""
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self.sock.settimeout(TIMEOUT_S)
        self.sock.connect(self.endpoint)

    def __enter__(self) -> "Client":
        return self

    def __exit__(self, *exc: object) -> None:
        self.close()

    def close(self) -> None:
        try:
            self.sock.close()
        except Exception:
            pass

    def _write(self, obj: dict) -> None:
        self.sock.sendall((json.dumps(obj, ensure_ascii=False) + "\n").encode("utf-8"))

    def _read(self, deadline: float) -> dict | None:
        while True:
            i = self._buf.find(b"\n")
            if i >= 0:
                line = self._buf[:i]
                self._buf = self._buf[i + 1:]
                if not line.strip():
                    continue
                return json.loads(line.decode("utf-8"))
            remain = deadline - time.time()
            if remain <= 0:
                raise TimeoutError("WBIPC read timeout")
            self.sock.settimeout(remain)
            chunk = self.sock.recv(65536)
            if not chunk:
                return None
            self._buf += chunk

    def handshake(self) -> None:
        cnonce = base64.urlsafe_b64encode(secrets.token_bytes(16)).decode().rstrip("=")
        dl = time.time() + TIMEOUT_S
        self._write({
            "type": "session_hello",
            "protocol_min": PROTOCOL,
            "protocol_max": PROTOCOL,
            "client_nonce": cnonce,
            "ticket_id": ticket_id(self.ticket),
            "client": {"kind": "python-skill", "id": "officecrew-credits", "version": "1.0"},
        })
        msg = self._read(dl)
        if not msg or msg.get("type") != "session_challenge":
            raise RuntimeError("unexpected handshake reply")
        transcript = {
            "protocol": PROTOCOL, "endpoint": self.endpoint,
            "clientNonce": cnonce, "serverNonce": msg["server_nonce"],
        }
        if not hmac.compare_digest(_proof(self.ticket, "server", transcript), msg["server_proof"]):
            raise RuntimeError("server proof mismatch")
        self._write({"type": "session_prove", "client_proof": _proof(self.ticket, "client", transcript)})
        msg = self._read(dl)
        if not msg or msg.get("type") != "session_hello_ack":
            raise RuntimeError("handshake not acknowledged")

    def invoke(self, method: str, params: dict) -> dict:
        cid = secrets.randbelow(2 ** 31)
        self._write({"jsonrpc": "2.0", "id": cid, "method": method, "params": params, "mode": "call"})
        dl = time.time() + TIMEOUT_S
        while True:
            msg = self._read(dl)
            if msg is None:
                raise RuntimeError("connection closed")
            if "jsonrpc" not in msg:
                continue
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(str(msg["error"]))
                return msg.get("result") or {}

    def http(self, method: str, path: str, body: dict | None = None) -> dict:
        pipe = self.invoke("broker/GetPipe", {"pipe": "wb.request"})
        chan = pipe["channel"]
        params: dict = {"method": method, "path": path}
        if body is not None:
            params["body_b64"] = base64.b64encode(
                json.dumps(body, ensure_ascii=False).encode("utf-8")
            ).decode("ascii")
        r = self.invoke(f"{chan}/http.fetch", params)
        text = base64.b64decode(r.get("body_b64") or "").decode("utf-8", errors="replace")
        return json.loads(text) if text else {}


def main() -> None:
    try:
        with Client() as c:
            c.handshake()
            resp = c.http("POST", API_PATH, {})
        data = (resp.get("data") or {}) if isinstance(resp, dict) else {}
        total = data.get("TotalCredits")
        if total is None:
            raise RuntimeError("TotalCredits missing")
        value = float(total)
        if value < 0:
            raise RuntimeError("invalid TotalCredits")
        print(json.dumps({"ok": True, "remaining": value}, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"ok": False, "error": type(e).__name__}, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
