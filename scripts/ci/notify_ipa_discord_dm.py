#!/usr/bin/env python3
"""Send Build IPA success notify as a Discord Bot DM (no webhook).

Env (required for send):
  DISCORD_BOT_TOKEN — bot token (never printed)
  RUN_URL, COMMIT_MSG, COMMIT_SHORT, IPA_MB, IPA_NAME

Exits 0 with a skip message when DISCORD_BOT_TOKEN is empty.
Never logs the token or Authorization header.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request

DISCORD_API = "https://discord.com/api/v10"
OWNER_RECIPIENT_ID = "1518284638508945424"
RG_RED = 16713474  # #ff0702


def _request(method: str, url: str, token: str, body: dict | None = None) -> dict:
    data = None if body is None else json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bot {token}",
            "Content-Type": "application/json",
            "User-Agent": "RankedGym-BuildIPA-Notify (github-actions)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read().decode("utf-8") or "{}"
            return json.loads(raw)
    except urllib.error.HTTPError as exc:
        # Do not include request headers (token). Body may help debug API errors.
        err_body = exc.read().decode("utf-8", errors="replace")[:500]
        raise SystemExit(f"Discord API {method} {url} failed: HTTP {exc.code}: {err_body}") from None


def main() -> int:
    token = (os.environ.get("DISCORD_BOT_TOKEN") or "").strip()
    if not token:
        print("DISCORD_BOT_TOKEN not set — skip Discord DM")
        return 0

    run_url = os.environ["RUN_URL"]
    commit_msg = os.environ["COMMIT_MSG"]
    commit_short = os.environ["COMMIT_SHORT"]
    ipa_mb = os.environ["IPA_MB"]
    ipa_name = os.environ.get("IPA_NAME") or "ranked-gym-ios-ipa"

    # A — open / reuse DM channel with owner
    dm = _request(
        "POST",
        f"{DISCORD_API}/users/@me/channels",
        token,
        {"recipient_id": OWNER_RECIPIENT_ID},
    )
    dm_channel_id = dm.get("id")
    if not dm_channel_id:
        raise SystemExit("Discord DM channel open failed (empty id)")
    print("Discord DM channel ready")

    # B — send Ranked Gym red embed into the DM
    payload = {
        "embeds": [
            {
                "title": "Ranked Gym — Nouvel IPA prêt",
                "color": RG_RED,
                "fields": [
                    {
                        "name": "Commit",
                        "value": f"{commit_msg} (`{commit_short}`)",
                        "inline": False,
                    },
                    {
                        "name": "Taille",
                        "value": f"~{ipa_mb} Mo",
                        "inline": True,
                    },
                    {
                        "name": "Fichier",
                        "value": ipa_name,
                        "inline": True,
                    },
                    {
                        "name": "Téléchargement",
                        "value": f"[Ouvrir l'artifact du run]({run_url})",
                        "inline": False,
                    },
                ],
            }
        ]
    }
    _request(
        "POST",
        f"{DISCORD_API}/channels/{dm_channel_id}/messages",
        token,
        payload,
    )
    print("Discord DM notification sent")
    return 0


if __name__ == "__main__":
    sys.exit(main())
