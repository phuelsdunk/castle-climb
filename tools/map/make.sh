#!/bin/sh
# Everything about the map again from its fixed numbers, by code only: the land (land/), its painted ground, and pictures of it in out/. About a minute and a half
set -e
cd "$(dirname "$0")"
node world.mjs
node bake.cjs
node shot.cjs
