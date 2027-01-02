#!/usr/bin/env python3
"""Détecte les imports relatifs inutilisés (contrôle statique léger).

Pour chaque import relatif d'un fichier Dart, le script liste les symboles
publics déclarés dans le fichier importé et vérifie qu'au moins l'un d'eux
apparaît dans le fichier importeur. Un import sans symbole utilisé est
signalé : l'analyseur Dart le rapporte comme avertissement.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

DECL = re.compile(
    r'^(?:abstract\s+)?(?:final\s+|base\s+|interface\s+|sealed\s+)*'
    r'(?:class|enum|mixin|extension)\s+(\w+)'
    r'|^(?:const|final)\s+(?:[\w<>,\s?]+\s+)?(\w+)\s*='
    r'|^(?:[\w<>,\s?]+\s+)?(\w+)\s*(?:<[^>]*>)?\s*\([^;]*?\)\s*(?:async\s*)?(?:\{|=>)',
    re.MULTILINE,
)


def declared_names(path: Path) -> set[str]:
    text = path.read_text(encoding='utf-8')
    names: set[str] = set()
    for m in DECL.finditer(text):
        for g in m.groups():
            if g:
                names.add(g)
    return names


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
        text = f.read_text(encoding='utf-8')
        body = re.sub(r"^import\s+'[^']+';", '', text, flags=re.MULTILINE)
        for m in re.finditer(r"^import\s+'(\.[^']+)';", text, flags=re.MULTILINE):
            target = (f.parent / m.group(1)).resolve()
            if not target.exists():
                problems.append(f'{f}: import introuvable {m.group(1)}')
                continue
            names = declared_names(target)
            if not names:
                continue
            if not any(re.search(rf'\b{re.escape(n)}\b', body) for n in names):
                problems.append(f'{f}: import inutilisé {m.group(1)}')

    for p in problems:
        print(p)
    print(f'{len(files)} fichiers analysés, {len(problems)} problème(s)')
    return 1 if problems else 0


if __name__ == '__main__':
    raise SystemExit(main())
