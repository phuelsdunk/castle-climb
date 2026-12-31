#!/bin/sh
# Everything about the map again from its fixed numbers, by code only: the land, its painted ground, and pictures of it in out/. A few minutes
set -e
cd "$(dirname "$0")"
node ../../docs/opening-map/terrain.mjs
node bake.cjs
node shot.cjs
