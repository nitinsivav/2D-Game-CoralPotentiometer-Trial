export function calibration(actualPosition,target,tolerance=.05){const aligned=Math.abs(actualPosition-target)<=tolerance;return{left:aligned,right:aligned,aligned}}
