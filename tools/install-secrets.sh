#!/usr/bin/env bash
# Installe la clé de signature de publication dans les secrets du dépôt.
#
# Prérequis : `gh` authentifié avec un compte administrateur du dépôt
# (le jeton du workflow GitHub Actions n'a pas, lui, la permission d'écrire
# dans l'API des secrets : c'est pourquoi cette étape est faite en local).
#
# Usage :
#   tools/generate-keystore.sh        # si la clé n'existe pas encore
#   tools/install-secrets.sh [repo]   # ex. joavant/dashboard
set -euo pipefail

REPO="${1:-joavant/dashboard}"
KEYSTORE="android/release-keystore.p12"
PROPERTIES="android/key.properties"

if ! command -v gh >/dev/null 2>&1; then
  echo "Le client GitHub (gh) est requis." >&2
  exit 1
fi

if [ ! -f "$KEYSTORE" ] || [ ! -f "$PROPERTIES" ]; then
  echo "Clé de signature absente : lancez d'abord tools/generate-keystore.sh" >&2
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
echo "Le prochain build de \`main\` signera l'APK avec cette clé : le"
echo "certificat ne changera plus d'une version à l'autre."
