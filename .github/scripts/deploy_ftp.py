#!/usr/bin/env python3
"""Incremental FTP deployment script for CWP Pure-FTPd hosting.

Avoids basic-ftp's EPSV fallback quirks, prints exact PASV ports (without
secrets) for fast diagnostics, retries blocked passive data ports if needed,
and uses a remote .ftp-deploy-manifest.json so only changed files upload.
"""

from __future__ import annotations

import ftplib
import hashlib
import io
import json
import os
import posixpath
import socket
import sys
from pathlib import Path

MANIFEST_NAME = ".ftp-deploy-manifest.json"
DEFAULT_TIMEOUT = 15
DATA_CONNECT_RETRIES = 4


class ResilientFTP(ftplib.FTP):
    """FTP client with retry on passive data-socket timeouts."""

    def ntransfercmd(self, cmd: str, rest: int | None = None):
        last_err: Exception | None = None
        for attempt in range(1, DATA_CONNECT_RETRIES + 1):
            host, port = self.makepasv()
            try:
                conn = socket.create_connection((host, port), self.timeout)
            except OSError as exc:
                last_err = exc
                print(
                    f"PASV data connect failed (attempt {attempt}/{DATA_CONNECT_RETRIES}, port {port}): {exc}",
                    flush=True,
                )
                continue

            try:
                if rest is not None:
                    self.voidcmd(f"REST {rest}")
                resp = self.sendcmd(cmd)
                if resp[0] == "2":
                    resp = self.getresp()
                if resp[0] != "1":
                    conn.close()
                    raise ftplib.error_reply(resp)
                return conn, None
            except Exception:
                conn.close()
                raise

        assert last_err is not None
        raise last_err


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_local_files(dist_dir: Path) -> dict[str, tuple[Path, str]]:
    files: dict[str, tuple[Path, str]] = {}
    for p in sorted(dist_dir.rglob("*")):
        if p.is_file():
            rel = p.relative_to(dist_dir).as_posix()
            files[rel] = (p, sha256_file(p))
    return files


def ensure_remote_dir(ftp: ResilientFTP, remote_dir: str, created: set[str]) -> None:
    if not remote_dir or remote_dir in (".", "/"):
        return
    parts = [part for part in remote_dir.split("/") if part and part != "."]
    cur = ""
    for part in parts:
        cur = f"{cur}/{part}" if cur else part
        if cur in created:
            continue
        try:
            ftp.mkd(cur)
        except ftplib.error_perm as exc:
            # 550 typically means directory already exists
            if not str(exc).startswith("550"):
                raise
        created.add(cur)


def load_remote_manifest(ftp: ResilientFTP) -> dict[str, str]:
    buf = io.BytesIO()
    try:
        ftp.retrbinary(f"RETR {MANIFEST_NAME}", buf.write)
    except ftplib.error_perm as exc:
        if str(exc).startswith("550"):
            print("No existing remote manifest; performing initial sync.")
            return {}
        raise
    try:
        data = json.loads(buf.getvalue().decode("utf-8"))
        if isinstance(data, dict):
            return {str(k): str(v) for k, v in data.items()}
    except Exception as exc:
        print(f"Warning: ignoring invalid remote manifest ({exc}).")
    return {}


def main() -> int:
    server = os.environ.get("CWP_FTP_SERVER", "").strip()
    username = os.environ.get("CWP_FTP_USERNAME", "").strip()
    password = os.environ.get("CWP_FTP_PASSWORD", "")
    server_dir = os.environ.get("CWP_FTP_DIR", "./").strip() or "./"
    dist_dir = Path(os.environ.get("LOCAL_DIST_DIR", "dist"))

    if not server or not username or not password:
        print("Missing CWP FTP credentials in environment.", file=sys.stderr)
        return 1
    if not dist_dir.is_dir():
        print(f"Build directory not found: {dist_dir}", file=sys.stderr)
        return 1

    local_files = collect_local_files(dist_dir)
    print(f"Prepared {len(local_files)} files in {dist_dir}/ for deployment.")

    ftp = ResilientFTP()
    ftp.connect(server, 21, timeout=DEFAULT_TIMEOUT)
    ftp.login(username, password)
    ftp.set_pasv(True)
    ftp.voidcmd("TYPE I")

    if server_dir not in (".", "./", "/"):
        ensure_remote_dir(ftp, server_dir.strip("/"), set())
        ftp.cwd(server_dir)
    print(f"Connected to FTP server; remote PWD={ftp.pwd()}")

    prev_manifest = load_remote_manifest(ftp)
    created_dirs: set[str] = set()
    uploaded = 0
    skipped = 0
    deleted = 0

    for rel_path, (local_path, digest) in local_files.items():
        if prev_manifest.get(rel_path) == digest:
            skipped += 1
            continue
        remote_parent = posixpath.dirname(rel_path)
        ensure_remote_dir(ftp, remote_parent, created_dirs)
        with local_path.open("rb") as fh:
            ftp.storbinary(f"STOR {rel_path}", fh)
        uploaded += 1
        print(f"Uploaded: {rel_path}")

    for old_path in sorted(set(prev_manifest.keys()) - set(local_files.keys())):
        try:
            ftp.delete(old_path)
            deleted += 1
            print(f"Deleted stale file: {old_path}")
        except ftplib.error_perm as exc:
            print(f"Note: could not delete {old_path}: {exc}")

    next_manifest = {rel: digest for rel, (_, digest) in local_files.items()}
    manifest_bytes = json.dumps(next_manifest, indent=2, sort_keys=True).encode("utf-8")
    ftp.storbinary(f"STOR {MANIFEST_NAME}", io.BytesIO(manifest_bytes))

    ftp.quit()
    print(
        f"FTP sync complete: uploaded={uploaded}, skipped={skipped}, deleted={deleted}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
