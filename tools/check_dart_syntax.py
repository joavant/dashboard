#!/usr/bin/env python3
"""Vérification structurelle des fichiers Dart (sans SDK Dart disponible).

Le script vérifie l'équilibrage des accolades, parenthèses et crochets, en
ignorant les commentaires et les chaînes (y compris brutes et multilignes).
Il ne remplace pas l'analyseur Dart, mais il attrape les erreurs de frappe
grossières avant de pousser le code.
"""
from __future__ import annotations

import sys
from pathlib import Path

PAIRS = {')': '(', ']': '[', '}': '{'}
OPEN = set('([{')


def scan(path: Path) -> list[str]:
    text = path.read_text(encoding='utf-8')
    problems: list[str] = []
    stack: list[tuple[str, int]] = []
    i = 0
    line = 1
    n = len(text)

    while i < n:
        ch = text[i]
        if ch == '\n':
            line += 1
            i += 1
            continue

        # Commentaires
        if ch == '/' and i + 1 < n and text[i + 1] == '/':
            while i < n and text[i] != '\n':
                i += 1
            continue
        if ch == '/' and i + 1 < n and text[i + 1] == '*':
            depth = 1
            i += 2
            while i < n and depth:
                if text[i] == '\n':
                    line += 1
                if text[i] == '/' and i + 1 < n and text[i + 1] == '*':
                    depth += 1
                    i += 2
                    continue
                if text[i] == '*' and i + 1 < n and text[i + 1] == '/':
                    depth -= 1
                    i += 2
                    continue
                i += 1
            if depth:
                problems.append(f'{path}:{line}: commentaire de bloc non terminé')
            continue

        # Chaînes
        if ch in "'\"":
            raw = i > 0 and text[i - 1] == 'r'
            triple = text[i:i + 3] in ("'''", '"""')
            quote = text[i:i + 3] if triple else ch
            i += len(quote)
            while i < n:
                c = text[i]
                if c == '\n':
                    line += 1
                    if not triple:
                        problems.append(f'{path}:{line}: chaîne non terminée')
                        break
                    i += 1
                    continue
                if not raw and c == '\\':
                    i += 2
                    continue
                if text.startswith(quote, i):
                    i += len(quote)
                    break
                i += 1
            continue

        if ch in OPEN:
            stack.append((ch, line))
            i += 1
            continue
        if ch in PAIRS:
            if not stack:
                problems.append(f'{path}:{line}: {ch} sans ouverture')
            else:
                opener, opened_line = stack.pop()
                if opener != PAIRS[ch]:
                    problems.append(
                        f'{path}:{line}: {ch} ne correspond pas à {opener} (ligne {opened_line})')
            i += 1
            continue
        i += 1

    for opener, opened_line in stack:
        problems.append(f'{path}:{opened_line}: {opener} jamais fermé')
    return problems


def main() -> int:
    roots = [Path(arg) for arg in sys.argv[1:]] or [Path('lib'), Path('test')]
    files: list[Path] = []
    for root in roots:
        if root.is_file():
            files.append(root)
        else:
            files.extend(sorted(root.rglob('*.dart')))

    problems: list[str] = []
    for f in files:
        problems.extend(scan(f))

    for p in problems:
        print(p)
    print(f'{len(files)} fichiers analysés, {len(problems)} problème(s)')
    return 1 if problems else 0


if __name__ == '__main__':
    raise SystemExit(main())
