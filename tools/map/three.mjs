// Makes three.js of the app, only what the map needs: npm i three@0.188.0 esbuild, then node three.mjs (in this folder)
import {build} from 'esbuild';
const ENTRY=`export {WebGLRenderer,Scene,OrthographicCamera,Mesh,InstancedMesh,BufferGeometry,BufferAttribute,PlaneGeometry,ShaderMaterial,DataTexture,Matrix4,Vector3,Vector4,DoubleSide,RedFormat,LinearFilter,ShapeUtils,WebGLRenderTarget,DepthTexture,FloatType} from 'three/src/Three.js'`;
// The map draws with its own shaders only. What the renderer would need for the library's own materials, backgrounds, reflections, soft shadows and VR is left out. Whoever uses one of these takes it out of this list
const EMPTY={
 'shaders/ShaderChunk.js':`import colorspace_pars_fragment from './ShaderChunk/colorspace_pars_fragment.glsl.js';export const ShaderChunk={colorspace_pars_fragment}`, // stands in every program
 'shaders/ShaderLib.js':'export const ShaderLib={}',
 'ShaderLib/vsm.glsl.js':`export const vertex='',fragment=''`,
 'shaders/DFGLUTData.js':'export const getDFGLUT=()=>null',
 'extras/PMREMGenerator.js':'export class PMREMGenerator{}',
 'extras/BackgroundBlurGenerator.js':'export class BackgroundBlurGenerator{}',
 'webxr/WebXRManager.js':'export class WebXRManager{enabled=false;isPresenting=false;addEventListener(){}removeEventListener(){}setAnimationLoop(){}dispose(){}getEnvironmentBlendMode(){}}'};
const left=new Set(Object.keys(EMPTY));
await build({stdin:{contents:ENTRY,resolveDir:import.meta.dirname},bundle:true,minify:true,format:'esm',banner:{js:'/**\n * @license\n * Copyright 2010-2026 Three.js Authors\n * SPDX-License-Identifier: MIT\n */'},outfile:new URL('../../three.js',import.meta.url).pathname,
 plugins:[{name:'empty',setup(b){b.onLoad({filter:/three\/src\/.*\.js$/},a=>{const k=Object.keys(EMPTY).find(k=>a.path.endsWith('/'+k));if(!k)return;left.delete(k);return{contents:EMPTY[k],resolveDir:a.path.replace(/\/[^/]*$/,'')}})}}]});
if(left.size)throw Error('three has changed, not found: '+[...left]);
