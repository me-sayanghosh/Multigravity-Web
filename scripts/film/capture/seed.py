"""Sample repos, accounts and chats for the film: seed.py repos|data <work folder>"""

import json
import os
import sqlite3
import sys
import time
import uuid

step, work = sys.argv[1:]
PROJECTS = ["storefront", "mobile-app", "docs-site"]
ACCOUNTS = [("maya", "Maya"), ("studio", "Studio"), ("lab", "Lab")]
MINUTE, HOUR, DAY = 60_000, 3_600_000, 86_400_000
CHATS = [
    ("maya", "storefront", "Move checkout to server actions", 2 * HOUR),
    ("studio", "storefront", "Audit the auth refresh race", 5 * HOUR),
    ("lab", "storefront", "Trim the product page bundle", DAY),
    ("studio", "mobile-app", "Add offline mode to the cart", 3 * HOUR),
    ("maya", "mobile-app", "Upgrade to the new camera API", 2 * DAY),
    ("lab", "docs-site", "Document the webhooks", DAY),
]
BILLING = """import { gateway } from './gateway';

export type Charge = { id: string; amount: number; currency: string };

export async function chargeCard(amount: number, currency = 'usd'): Promise<Charge> {
  if (amount <= 0) throw new Error('Amount must be positive');
  return gateway.charge({ amount, currency });
}
"""
TESTS = """import { expect, test } from 'vitest';
import { chargeCard } from './billing';
import { gateway } from './gateway';

test('charges the card once when the gateway is healthy', async () => {
  await chargeCard(4200);
  expect(gateway.charge).toHaveBeenCalledTimes(1);
});
"""


def folder(name):
    return f"{work}/code/{name}"


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as file:
        file.write(text)


def repos():
    for name in PROJECTS:
        write(f"{folder(name)}/README.md", f"# {name}\n")
        write(f"{folder(name)}/src/index.ts", "export {};\n")
    write(f"{folder('storefront')}/src/billing.ts", BILLING)
    write(f"{folder('storefront')}/src/billing.test.ts", TESTS)
    write(
        f"{folder('storefront')}/src/gateway.ts",
        "export const gateway = { charge: async (c) => ({ id: 'ch_1', ...c }) };\n",
    )


def data():
    db = sqlite3.connect(f"{work}/data/multigravity.sqlite")
    now = int(time.time() * 1000)

    def insert(table, **row):
        columns = ", ".join(row)
        marks = ", ".join("?" * len(row))
        db.execute(f"insert or replace into {table} ({columns}) values ({marks})", [*row.values()])

    for priority, (key, label) in enumerate(ACCOUNTS):
        profile = f"{work}/data/profiles/{key}"
        os.makedirs(profile, exist_ok=True)
        insert("accounts", id=key, label=label, profile_folder=profile, status="idle",
               created_at=now - 9 * DAY, updated_at=now, auth_method="oauth-personal",
               priority=priority, email=f"{key}@example.com")
        for i, name in enumerate(PROJECTS):
            insert("account_projects", id=str(uuid.uuid4()), account_id=key,
                   folder_path=folder(name), display_name=name, default_mode="editable",
                   created_at=now - 9 * DAY + i, last_used_at=now - i * HOUR)
    for account, project, title, age in CHATS:
        task = str(uuid.uuid4())
        insert("tasks", id=task, account_id=account, title=title, state="done",
               model="gemini-4-hydrogen", effort="medium", created_at=now - age,
               finished_at=now - age + 6 * MINUTE, project_folder=folder(project),
               permission_mode="default")
        for role, text in (("user", title), ("assistant", "Done.")):
            insert("messages", id=str(uuid.uuid4()), task_id=task, role=role, content=text,
                   timestamp=now - age)
    settings = {
        "keepAwake": False,
        "keepInMenuBar": False,
        "trustedFolders": [folder(name) for name in PROJECTS],
        "notificationsEnabled": False,
        "railWidth": 300,
        "quickPrompt": {"enabled": False},
        "appearance": {"translucentSidebar": False, "systemAccent": False},
    }
    insert("app_settings", key="app_settings", value_json=json.dumps(settings), updated_at=now)
    db.commit()
    # Off the side of the screen, so filming stays out of the way.
    write(f"{work}/data/window.json", json.dumps({"x": -6000, "y": 120, "width": 1280, "height": 800}))


{"repos": repos, "data": data}[step]()
