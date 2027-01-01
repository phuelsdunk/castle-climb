# run in this folder: makes ex.mjs, explain.js with the functions film.mjs needs
(sed "s#'\./#'../../#" ../../explain.js; echo; echo 'export{story,targets,backRank,near,all,kingOf,material,VAL,between,turned,names}') > ex.mjs
