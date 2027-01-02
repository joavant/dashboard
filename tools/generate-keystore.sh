#!/usr/bin/env bash
# Génère la clé de signature de publication de l'application Android.
#
# La clé privée n'est jamais versionnée : le fichier produit est ignoré par
# `.gitignore` et la CI utilise, elle, les secrets du dépôt (workflow
# « Bootstrap signing key »).
#
# Usage :
#   tools/generate-keystore.sh [chemin/du/fichier.p12]
#
# Le mot de passe est tiré au hasard et affiché : il doit être conservé
# (il ne pourra pas être retrouvé ensuite).
set -euo pipefail

STORE_FILE="${1:-android/release-keystore.p12}"
ALIAS="joavant-dashboard"
DAYS=10000

if ! command -v openssl >/dev/null 2>&1; then
  echo "openssl est requis." >&2
  exit 1
fi

if [ -f "$STORE_FILE" ]; then
  echo "Le fichier $STORE_FILE existe déjà : le certificat ne doit pas changer."
  echo "Supprimez-le volontairement pour générer une nouvelle clé (l'application devra être réinstallée)."
  exit 1
fi

PASSWORD="$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 32)"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Certificat auto-signé (10 000 jours ≈ 27 ans) et conteneur PKCS#12 lisible
# par Gradle (storeType=pkcs12).
openssl req -x509 -newkey rsa:4096 -sha256 -days "$DAYS" -nodes \
  -keyout "$TMP/key.pem" -out "$TMP/cert.pem" \
  -subj "/CN=joavant.dashboard/OU=Dashboard Personnel/O=joavant/C=FR" >/dev/null 2>&1

openssl pkcs12 -export \
  -inkey "$TMP/key.pem" -in "$TMP/cert.pem" \
  -name "$ALIAS" -out "$STORE_FILE" \
  -passout "pass:$PASSWORD" \
  -keypbe PBE-SHA1-3DES -certpbe PBE-SHA1-3DES -macalg sha1

cat > android/key.properties <<PROPS
storePassword=$PASSWORD
keyPassword=$PASSWORD
keyAlias=$ALIAS
storeFile=$(basename "$STORE_FILE")
storeType=pkcs12
PROPS

echo "Clé générée : $STORE_FILE"
echo "Alias       : $ALIAS"
echo "Mot de passe: $PASSWORD"
echo
openssl x509 -in "$TMP/cert.pem" -noout -fingerprint -sha256 | sed 's/^/Empreinte SHA-256 du certificat : /'
echo
echo "Ce mot de passe n'est stocké nulle part : conservez-le (il faut les mêmes"
echo "valeurs pour key.properties et pour les secrets de la CI)."
