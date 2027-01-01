# run in this folder: makes ex.mjs, explain.js with the inner functions that the films need
(sed "s#'\./#'../../#" ../../explain.js; echo; echo 'export{story,targets,backRank,near,all,kingOf,material,VAL,between,turned,names,next,points,safeMoves,atHome,passed,pawns,row,col,reach,quiet,steps,SOFT}') > ex.mjs
