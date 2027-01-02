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

# L'argument peut être l'archive ZIP téléchargée depuis l'onglet Actions :
# elle est décompressée dans un dossier temporaire.
if [ -f "$DIR" ] && [ "${DIR##*.}" = "zip" ]; then
  command -v unzip >/dev/null 2>&1 || { echo "unzip est requis." >&2; exit 1; }
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT
  echo "Décompression de $DIR …"
  unzip -q -o "$DIR" -d "$TMP"
  DIR="$TMP"
fi

# Recherche du fichier dans le dossier (ou l'un de ses sous-dossiers).
find_file() {
  local found
  found="$(find "$DIR" -maxdepth 4 -name "$1" -type f 2>/dev/null | head -1)"
  if [ -n "$found" ]; then
    echo "$found"
    return 0
  fi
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

# La clé doit correspondre à celle qui a signé les APK déjà publiés :
# l'empreinte du certificat est affichée pour comparaison.
if command -v openssl >/dev/null 2>&1; then
  FINGERPRINT="$(openssl pkcs12 -in "$KEYSTORE" -passin "pass:$STORE_PASSWORD" -nokeys -clcerts 2>/dev/null \
    | openssl x509 -noout -fingerprint -sha256 2>/dev/null | sed 's/.*=//')"
  echo "Certificat de la clé : ${FINGERPRINT:-<inconnu>}"
  echo "À comparer avec l'empreinte publiée dans les notes de la release apk-latest."
fi

echo "Dépôt de la clé de signature dans les secrets de $REPO …"
echo "(gh doit être authentifié avec un compte administrateur du dépôt)"


# La clé est chiffrée en base64 : un secret ne peut pas contenir de données
# binaires brutes.
KEYSTORE_B64="$(base64 < "$KEYSTORE" | tr -d '\n')"
gh secret set ANDROID_KEYSTORE_BASE64 --repo "$REPO" --body "$KEYSTORE_B64"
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
