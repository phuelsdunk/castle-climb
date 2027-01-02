#!/bin/sh
# Everything about the map again from its fixed numbers, by code only: the land, the sizes of the places, and pictures in out/. A few minutes
set -e
cd "$(dirname "$0")"
node ../../docs/opening-map/terrain.mjs
node ../../docs/places-look/app.mjs
node ../pack.mjs
node shot.cjs
