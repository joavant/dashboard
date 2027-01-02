#!/usr/bin/env bash
# Installe la clé de signature de publication dans les secrets du dépôt.
#
# Prérequis : `gh` authentifié avec un compte administrateur du dépôt.
# Le jeton du workflow GitHub Actions n'a pas, lui, la permission d'écrire
# dans l'API des secrets : l'installation se fait donc en local.
#
# Usage :
#   tools/install-secrets.sh [dossier-de-la-clé] [dépôt]
#
# Le dossier de la clé contient :
#   - release-keystore.p12 (ou android/release-keystore.p12)
#   - key.properties       (ou android/key.properties)
#
# Source recommandée : l'artefact `release-signing-key` du dernier run du
# workflow « Bootstrap signing key » (ou du dernier build), téléchargé depuis
# l'onglet Actions du dépôt.
#
# ⚠ Ne JAMAIS régénérer la clé si un APK signé a déjà été publié : le
# certificat changerait et les installations existantes ne pourraient plus
# être mises à jour.
set -euo pipefail

DIR="${1:-android}"
REPO="${2:-joavant/dashboard}"

if ! command -v gh >/dev/null 2>&1; then
  echo "Le client GitHub (gh) est requis." >&2
  exit 1
fi

find_file() {
  for candidate in "$DIR/$1" "$DIR/android/$1" "android/$1"; do
    if [ -f "$candidate" ]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

KEYSTORE="$(find_file release-keystore.p12 || true)"
PROPERTIES="$(find_file key.properties || true)"

if [ -z "$KEYSTORE" ] || [ -z "$PROPERTIES" ]; then
  echo "Clé de signature introuvable dans « $DIR »." >&2
  echo "Attendu : release-keystore.p12 et key.properties." >&2
  exit 1
fi

read_property() {
  grep "^$1=" "$PROPERTIES" | head -1 | cut -d= -f2-
}

STORE_PASSWORD="$(read_property storePassword)"
KEY_PASSWORD="$(read_property keyPassword)"
KEY_ALIAS="$(read_property keyAlias)"

if [ -z "$STORE_PASSWORD" ] || [ -z "$KEY_PASSWORD" ] || [ -z "$KEY_ALIAS" ]; then
  echo "Lecture de $PROPERTIES impossible." >&2
  exit 1
fi

echo "Dépôt de la clé de signature dans les secrets de $REPO …"

# La clé est chiffrée en base64 : un secret ne peut pas contenir de données
# binaires brutes.
gh secret set ANDROID_KEYSTORE_BASE64 --repo "$REPO" --body-file <(base64 -w0 "$KEYSTORE" | tr -d '\n')
gh secret set ANDROID_KEYSTORE_PASSWORD --repo "$REPO" --body "$STORE_PASSWORD"
gh secret set ANDROID_KEY_PASSWORD --repo "$REPO" --body "$KEY_PASSWORD"
gh secret set ANDROID_KEY_ALIAS --repo "$REPO" --body "$KEY_ALIAS"

echo
echo "Secrets installés :"
echo "  ANDROID_KEYSTORE_BASE64"
echo "  ANDROID_KEYSTORE_PASSWORD"
echo "  ANDROID_KEY_ALIAS"
echo "  ANDROID_KEY_PASSWORD"
echo
echo "Copie durable : la clé ne dépend plus de la conservation des artefacts."
echo "Le prochain build de \`main\` signera l'APK avec cette clé."
