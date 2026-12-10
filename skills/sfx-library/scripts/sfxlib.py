#!/usr/bin/env python3
"""sfxlib: a local library of recorded sound effects (CC0 / CC BY), filled from Freesound on demand.

Each sound is searched for and downloaded once, then found on disk next time. Every file has one line in
<library>/index.jsonl (name, tags, duration, licence, author, link, sha256), so credits are never lost.

Commands
  login               Connect to Freesound with OAuth2 (needed to download original files). Run once;
                      the token refreshes itself.
  search QUERY        Search the local library first, then Freesound. Prints candidates only; downloads nothing.
  get ID [ID ...]     Download Freesound sounds (original file) into the library. Run only after the user OKs
                      the list.
  add FOLDER          Register a pack you downloaded yourself (Kenney, OpenGameArt ...) in the index.
  credits ID [ID ...] Print credit lines for the sounds a short uses (CC BY needs them; CC0 is listed too).

Settings (environment variables)
  SFX_LIBRARY_DIR          Library folder (or pass --lib). Kept outside any repo.
  FREESOUND_CLIENT_ID      OAuth2 client id from https://freesound.org/apiv2/apply
  FREESOUND_CLIENT_SECRET  Optional; only if your Freesound credential needs it.
  FREESOUND_REDIRECT_URI   The callback URL registered for the credential. If it is http://localhost:PORT/...,
                           `login` catches the code itself; otherwise paste the code with `login --code CODE`.

Examples
  python sfxlib.py search "glass break" --max-dur 4
  python sfxlib.py get 398041 512207
  python sfxlib.py add ./kenney_impact-sounds --license CC0 --source https://kenney.nl/assets/impact-sounds --author Kenney
  python sfxlib.py credits fs:398041 fs:512207
"""
import argparse
import base64
import datetime as dt
import hashlib
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import wave
from pathlib import Path

API = "https://freesound.org/apiv2"
AUDIO_EXT = {".wav", ".flac", ".ogg", ".mp3", ".aif", ".aiff", ".m4a"}
FS_FIELDS = "id,name,username,license,duration,url,tags,description,type,samplerate,channels,bitdepth,filesize"
# Freesound licence filter names -> ours. Search filters by name; a sound's `license` field is the licence URL.
LICENSES = {"Creative Commons 0": "CC0", "Attribution": "CC-BY"}


def lic_of(url):
    """Our licence for a Freesound licence URL: CC0, CC-BY, or None (NonCommercial, Sampling+ ... are refused)."""
    u = (url or "").lower()
    if "/publicdomain/zero/" in u:
        return "CC0"
    if re.search(r"/licenses/by/\d", u):
        return "CC-BY"
    return None


def lic_label(lic, url):
    """Credit label with the version from the URL, e.g. 'CC BY 4.0'."""
    m = re.search(r"/(\d\.\d)/?$", url or "")
    return ("CC0" if lic == "CC0" else "CC BY") + (f" {m.group(1)}" if m else "")
CONFIG_DIR = Path.home() / ".config" / "sfxlib"
TOKEN_FILE = CONFIG_DIR / "freesound_token.json"
PENDING_FILE = CONFIG_DIR / "freesound_login.json"


def die(msg):
    print(f"sfxlib: {msg}", file=sys.stderr)
    sys.exit(1)


# ------------------------------------------------------------------ library + index
def lib_dir(args):
    d = args.lib or os.environ.get("SFX_LIBRARY_DIR")
    if not d:
        die("set SFX_LIBRARY_DIR (or pass --lib) to the folder that holds your sound library")
    p = Path(d).expanduser()
    p.mkdir(parents=True, exist_ok=True)
    return p


def read_index(lib):
    f = lib / "index.jsonl"
    if not f.exists():
        return []
    out = []
    for line in f.read_text(encoding="utf-8").splitlines():
        if line.strip():
            out.append(json.loads(line))
    return out


def append_index(lib, entries):
    with (lib / "index.jsonl").open("a", encoding="utf-8") as f:
        for e in entries:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def duration_of(path):
    if path.suffix.lower() == ".wav":
        try:
            with wave.open(str(path)) as w:
                return round(w.getnframes() / w.getframerate(), 3)
        except (wave.Error, EOFError):
            pass  # float or extensible WAV: fall through to ffprobe
    ffprobe = shutil.which("ffprobe")
    if ffprobe:
        r = subprocess.run([ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                           capture_output=True, text=True, encoding="utf-8")
        try:
            return round(float(r.stdout.strip()), 3)
        except ValueError:
            pass
    return None


def slug(text, n=48):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:n].strip("-") or "sound"


def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower()))


def local_search(index, query, lic, min_dur, max_dur):
    q = words(query)
    hits = []
    for e in index:
        if e["license"] not in lic:
            continue
        d = e.get("duration")
        if d is not None and ((min_dur is not None and d < min_dur) or (max_dur is not None and d > max_dur)):
            continue
        name_words = words(e.get("name", "")) | words(" ".join(e.get("tags", [])))
        text_words = name_words | words(e.get("description", ""))
        score = 2 * len(q & name_words) + len(q & (text_words - name_words))
        if score:
            hits.append((score, e))
    hits.sort(key=lambda h: -h[0])
    return [e for _, e in hits]


# ------------------------------------------------------------------ Freesound OAuth2
def client_id():
    cid = os.environ.get("FREESOUND_CLIENT_ID")
    if not cid:
        die("set FREESOUND_CLIENT_ID (create a credential at https://freesound.org/apiv2/apply)")
    return cid


def redirect_uri():
    r = os.environ.get("FREESOUND_REDIRECT_URI")
    if not r:
        die("set FREESOUND_REDIRECT_URI to the callback URL registered for your Freesound credential")
    return r


def b64url(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def post_form(url, data):
    body = urllib.parse.urlencode(data).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST",
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        die(f"Freesound refused the token request ({e.code}): {e.read().decode('utf-8', 'replace')[:300]}")


def save_token(tok):
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    tok["expires_at"] = time.time() + float(tok.get("expires_in", 86399)) - 60
    TOKEN_FILE.write_text(json.dumps(tok, indent=1), encoding="utf-8")
    try:
        TOKEN_FILE.chmod(0o600)
    except OSError:
        pass


def token_request(extra):
    data = {"client_id": client_id(), **extra}
    secret = os.environ.get("FREESOUND_CLIENT_SECRET")
    if secret:
        data["client_secret"] = secret
    save_token(post_form(f"{API}/oauth2/access_token/", data))


def access_token():
    if not TOKEN_FILE.exists():
        die("not logged in to Freesound: run `python sfxlib.py login` once")
    tok = json.loads(TOKEN_FILE.read_text(encoding="utf-8"))
    if time.time() >= tok.get("expires_at", 0):
        token_request({"grant_type": "refresh_token", "refresh_token": tok["refresh_token"]})
        tok = json.loads(TOKEN_FILE.read_text(encoding="utf-8"))
    return tok["access_token"]


def wait_for_code(redirect, state):
    """Serve one request on the localhost redirect URI and return the code in it."""
    from http.server import BaseHTTPRequestHandler, HTTPServer
    u = urllib.parse.urlparse(redirect)
    got = {}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got.update({k: v[0] for k, v in qs.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write("sfxlib: Freesound login received. You can close this tab.".encode("utf-8"))

        def log_message(self, *a):
            pass

    srv = HTTPServer((u.hostname, u.port or 80), Handler)
    srv.timeout = 600
    print(f"Waiting for the browser on {redirect} (up to 10 min) ...")
    srv.handle_request()
    srv.server_close()
    if got.get("error"):
        die(f"Freesound login refused: {got['error']}")
    if got.get("state") != state:
        die("login state did not match; run `login` again")
    if not got.get("code"):
        die("no code came back; run `login` again")
    return got["code"]


def cmd_login(args):
    if args.code:
        if not PENDING_FILE.exists():
            die("no login in progress: run `login` first, then `login --code CODE`")
        pend = json.loads(PENDING_FILE.read_text(encoding="utf-8"))
        token_request({"grant_type": "authorization_code", "code": args.code.strip(),
                       "redirect_uri": pend["redirect_uri"], "code_verifier": pend["verifier"]})
        PENDING_FILE.unlink()
        print("Logged in to Freesound. Token saved; it refreshes itself.")
        return
    redirect = redirect_uri()
    verifier = b64url(secrets.token_bytes(32))
    state = secrets.token_urlsafe(16)
    url = f"{API}/oauth2/authorize/?" + urllib.parse.urlencode({
        "client_id": client_id(), "response_type": "code", "redirect_uri": redirect, "state": state,
        "code_challenge": b64url(hashlib.sha256(verifier.encode("ascii")).digest()), "code_challenge_method": "S256"})
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    PENDING_FILE.write_text(json.dumps({"verifier": verifier, "state": state, "redirect_uri": redirect}), encoding="utf-8")
    print("Open this link, log in to Freesound and press Authorize:\n\n  " + url + "\n")
    if not args.no_browser:
        import webbrowser
        webbrowser.open(url)
    host = urllib.parse.urlparse(redirect).hostname
    if host in ("localhost", "127.0.0.1"):
        code = wait_for_code(redirect, state)
        token_request({"grant_type": "authorization_code", "code": code, "redirect_uri": redirect,
                       "code_verifier": verifier})
        PENDING_FILE.unlink()
        print("Logged in to Freesound. Token saved; it refreshes itself.")
    else:
        print("Freesound shows a code after you authorize. Within 10 minutes run:\n"
              "  python sfxlib.py login --code THE_CODE")


# ------------------------------------------------------------------ Freesound API
class StripAuthOnRedirect(urllib.request.HTTPRedirectHandler):
    """Keep the bearer token on freesound.org only, even if a download redirects to another host."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        new = super().redirect_request(req, fp, code, msg, headers, newurl)
        if new is not None and urllib.parse.urlparse(newurl).hostname != urllib.parse.urlparse(req.full_url).hostname:
            new.remove_header("Authorization")
        return new


OPENER = urllib.request.build_opener(StripAuthOnRedirect)


def api_open(path_or_url, params=None):
    url = path_or_url if path_or_url.startswith("http") else API + path_or_url
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {access_token()}"})
    try:
        return OPENER.open(req, timeout=60)
    except urllib.error.HTTPError as e:
        if e.code == 429:
            die("Freesound rate limit reached; wait a minute and try again")
        die(f"Freesound error {e.code} for {url}: {e.read().decode('utf-8', 'replace')[:300]}")


def api_json(path, params=None):
    with api_open(path, params) as r:
        return json.loads(r.read().decode("utf-8"))


def fs_search(query, lic, min_dur, max_dur, n, sort):
    names = [k for k, v in LICENSES.items() if v in lic]
    filt = ["license:(" + " OR ".join(f'"{x}"' for x in names) + ")"]
    if min_dur is not None or max_dur is not None:
        filt.append(f"duration:[{min_dur if min_dur is not None else '*'} TO {max_dur if max_dur is not None else '*'}]")
    res = api_json("/search/", {"query": query, "filter": " ".join(filt), "fields": FS_FIELDS,
                                "page_size": min(n * 2, 150), "sort": sort})
    out = [r for r in res.get("results", []) if lic_of(r.get("license")) in lic]  # double-check the licence
    return out[:n], res.get("count", 0)


# ------------------------------------------------------------------ commands
def fmt_dur(d):
    return f"{d:6.2f}s" if isinstance(d, (int, float)) else "     ?"


def cmd_search(args):
    lib = lib_dir(args)
    lic = {"cc0": {"CC0"}, "cc-by": {"CC-BY"}, "both": {"CC0", "CC-BY"}}[args.license]
    index = read_index(lib)
    local = local_search(index, args.query, lic, args.min_dur, args.max_dur)[:args.n]
    have = {e["id"] for e in index}
    remote, count = ([], 0)
    if not args.local_only:
        remote, count = fs_search(args.query, lic, args.min_dur, args.max_dur, args.n, args.sort)
    if args.json:
        print(json.dumps({"local": local, "freesound": remote, "freesound_count": count}, ensure_ascii=False, indent=1))
        return
    print(f"In the library ({len(local)}):")
    for e in local:
        print(f"  {e['id']:<16} {fmt_dur(e.get('duration'))}  {e['license']:<6} {e['name'][:50]:<50}  {e.get('author', '')}")
        print(f"  {'':16} {lib / e['file']}")
    if args.local_only:
        return
    print(f"\nFreesound ({len(remote)} of {count}):")
    for r in remote:
        mark = "  (already in library)" if f"fs:{r['id']}" in have else ""
        print(f"  fs:{r['id']:<13} {fmt_dur(r.get('duration'))}  {lic_of(r['license']):<6} {r['name'][:50]:<50}  "
              f"{r['username']}{mark}")
        print(f"  {'':16} {r['url']}")
    print("\nNothing was downloaded. After the user OKs the list: python sfxlib.py get <id> ...")


def fs_id(s):
    s = s.strip()
    m = re.fullmatch(r"(?:fs:)?(\d+)", s) or re.search(r"freesound\.org/people/[^/]+/sounds/(\d+)", s)
    if not m:
        die(f"not a Freesound id or link: {s}")
    return int(m.group(1))


def cmd_get(args):
    lib = lib_dir(args)
    have = {e["id"]: e for e in read_index(lib)}
    dest = lib / "freesound"
    dest.mkdir(exist_ok=True)
    new = []
    for raw in args.ids:
        sid = fs_id(raw)
        key = f"fs:{sid}"
        if key in have:
            print(f"{key}: already in the library -> {lib / have[key]['file']}")
            continue
        info = api_json(f"/sounds/{sid}/", {"fields": FS_FIELDS})
        lic = lic_of(info.get("license"))
        if not lic:
            print(f"{key}: SKIPPED, licence is '{info.get('license')}' (only CC0 and CC BY are allowed)")
            continue
        ext = "." + (info.get("type") or "wav").lower()
        target = dest / f"{sid}_{slug(info['name'].rsplit('.', 1)[0])}{ext}"
        part = target.with_name(target.name + ".part")
        with api_open(f"/sounds/{sid}/download/") as r, open(part, "wb") as f:
            shutil.copyfileobj(r, f)
        part.replace(target)
        e = {"id": key, "name": info["name"], "tags": info.get("tags", []),
             "description": (info.get("description") or "")[:400], "duration": info.get("duration"),
             "license": lic, "license_url": info.get("license"), "author": info["username"], "url": info["url"],
             "source": "freesound",
             "file": target.relative_to(lib).as_posix(), "sha256": sha256(target),
             "samplerate": info.get("samplerate"), "channels": info.get("channels"), "bitdepth": info.get("bitdepth"),
             "added": dt.date.today().isoformat()}
        new.append(e)
        have[key] = e
        print(f"{key}: {lic:<6} {info['name']}  by {info['username']}\n{'':8}-> {target}")
    append_index(lib, new)
    print(f"\n{len(new)} downloaded into {lib}")


def cmd_add(args):
    lib = lib_dir(args)
    folder = Path(args.folder).expanduser().resolve()
    if not folder.is_dir():
        die(f"not a folder: {folder}")
    lic = {"cc0": "CC0", "cc-by": "CC-BY"}[args.license.lower()]
    if lic == "CC-BY" and not args.author:
        die("CC BY sounds need --author for the credit line")
    index = read_index(lib)
    known = {e["sha256"] for e in index}
    tags = [t.strip() for t in (args.tags or "").split(",") if t.strip()]
    new = []
    for p in sorted(folder.rglob("*")):
        if p.suffix.lower() not in AUDIO_EXT or not p.is_file():
            continue
        h = sha256(p)
        if h in known:
            continue
        try:
            rel = p.relative_to(lib.resolve()).as_posix()
        except ValueError:
            rel = p.as_posix()  # outside the library: keep the absolute path
        name = p.stem.replace("_", " ").replace("-", " ")
        new.append({"id": f"local:{h[:12]}", "name": name,
                    "tags": tags + [w for w in words(p.parent.relative_to(folder).as_posix()) if len(w) > 2],
                    "description": "", "duration": duration_of(p), "license": lic, "author": args.author or "",
                    "url": args.source, "source": args.source, "file": rel, "sha256": h,
                    "added": dt.date.today().isoformat()})
        known.add(h)
    append_index(lib, new)
    print(f"Added {len(new)} files from {folder} ({lic}) to {lib / 'index.jsonl'}")


def cmd_credits(args):
    lib = lib_dir(args)
    by_id = {e["id"]: e for e in read_index(lib)}
    lines_by, lines_cc0 = [], []
    for raw in args.ids:
        key = raw if ":" in raw else f"fs:{fs_id(raw)}"
        e = by_id.get(key)
        if not e:
            die(f"{key} is not in the library")
        who = f" by {e['author']}" if e.get("author") else ""
        label = lic_label(e["license"], e.get("license_url"))
        line = f"\"{e['name']}\"{who} ({e['url']}), {label}"
        if e.get("license_url"):
            line += f" {e['license_url']}"
        (lines_by if e["license"] == "CC-BY" else lines_cc0).append(line)
    if lines_by:
        print("Sound effects (CC BY, credit required):")
        for l in lines_by:
            print(f"- {l}")
    if lines_cc0:
        print("Sound effects (CC0, no credit required):")
        for l in lines_cc0:
            print(f"- {l}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lib", help="library folder (default: $SFX_LIBRARY_DIR)")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("login", help="connect to Freesound (OAuth2, once)")
    p.add_argument("--code", help="the code Freesound showed, when the redirect is not localhost")
    p.add_argument("--no-browser", action="store_true", help="only print the link")
    p.set_defaults(fn=cmd_login)

    p = sub.add_parser("search", help="search the library, then Freesound (downloads nothing)")
    p.add_argument("query")
    p.add_argument("--license", choices=["cc0", "cc-by", "both"], default="both")
    p.add_argument("--min-dur", type=float, help="seconds")
    p.add_argument("--max-dur", type=float, help="seconds")
    p.add_argument("-n", type=int, default=12, help="results per source (default 12)")
    p.add_argument("--sort", default="score",
                   choices=["score", "downloads_desc", "rating_desc", "duration_asc", "duration_desc", "created_desc"])
    p.add_argument("--local-only", action="store_true", help="do not ask Freesound")
    p.add_argument("--json", action="store_true", help="machine-readable output")
    p.set_defaults(fn=cmd_search)

    p = sub.add_parser("get", help="download Freesound sounds (original files) into the library")
    p.add_argument("ids", nargs="+", help="Freesound ids, fs:<id> or sound page links")
    p.set_defaults(fn=cmd_get)

    p = sub.add_parser("add", help="register a folder of sounds you downloaded yourself")
    p.add_argument("folder")
    p.add_argument("--license", required=True, choices=["CC0", "CC-BY", "cc0", "cc-by"])
    p.add_argument("--source", required=True, help="where the pack came from (link)")
    p.add_argument("--author", help="required for CC BY")
    p.add_argument("--tags", help="comma-separated tags for every file")
    p.set_defaults(fn=cmd_add)

    p = sub.add_parser("credits", help="credit lines for the sounds a short uses")
    p.add_argument("ids", nargs="+", help="library ids (fs:123, local:abc...) or Freesound ids")
    p.set_defaults(fn=cmd_credits)

    args = ap.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
