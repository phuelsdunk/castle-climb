#!/bin/sh
# Everything about the map again from its fixed numbers, by code only: the land of the app (land/), the 3D land, its painted ground, and pictures of it in out/. About two minutes
set -e
cd "$(dirname "$0")"
node world.mjs
node world.mjs solid 0
node three/bake.cjs
node three/shot.cjs
