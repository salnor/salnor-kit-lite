#!/usr/bin/env python3
"""Check tracked text against private, externally supplied SHA-256 token hashes."""
import hashlib
import os
import re
import subprocess
import sys
from pathlib import Path

root = Path(subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip())
git_dir = Path(subprocess.check_output(['git', 'rev-parse', '--absolute-git-dir'], text=True).strip())
configured = os.environ.get('SALNOR_IDENTIFIER_HASHES', '')
if not configured:
    try:
        configured = (git_dir / 'salnor-identifier-hashes').read_text()
    except FileNotFoundError:
        sys.exit('Privacy check: identifier hash list is missing; configure it before committing or running CI.')

entries = []
for item in configured.splitlines():
    item = item.strip()
    if not item:
        continue
    if not re.fullmatch(r'[1-9][0-9]*:[0-9a-f]{64}', item):
        sys.exit('Privacy check: invalid hash list format.')
    length, digest = item.split(':', 1)
    entries.append((int(length), digest))
if not entries:
    sys.exit('Privacy check: identifier hash list is empty.')

paths = subprocess.check_output(['git', 'ls-files', '-z', '--cached'], cwd=root).split(b'\0')
failures = []
for raw in paths:
    if not raw:
        continue
    path = os.fsdecode(raw)
    try:
        data = subprocess.check_output(['git', 'show', ':' + path], cwd=root, stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:
        failures.append(path)
        continue
    # Scan printable runs in binary assets as well as source text; never print
    # matching content. The private identifiers configured here are ASCII.
    runs = re.findall(rb'[\x20-\x7e]{3,}', data)
    bad = any(re.search(rb'/Users/[A-Za-z0-9._-][^/\s"\x27<>]*', run) for run in runs)
    for length, digest in entries:
        if bad:
            break
        for run in runs:
            lower = run.lower()
            if any(hashlib.sha256(lower[i:i+length]).hexdigest() == digest for i in range(len(lower)-length+1)):
                bad = True
                break
    if bad:
        failures.append(path)
if failures:
    print('Privacy check failed in tracked files:', file=sys.stderr)
    for name in failures:
        print(name, file=sys.stderr)
    sys.exit(1)
print('Privacy check passed for tracked text and user-home paths.')
