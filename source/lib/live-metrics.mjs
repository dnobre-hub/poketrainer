export function metricFrame(from,to,progress){
 const start=Number.isFinite(from)&&from>=0?from:0,target=Number.isFinite(to)&&to>=0?to:0;
 if(target<start)return target;
 return Math.min(target,Math.max(start,Math.round(start+(target-start)*Math.max(0,Math.min(1,progress)))));
}
export function sameSession(a,b){return !!a&&a.id===b.id&&a.nick===b.nick&&a.sessionId===b.sessionId&&a.startedAt===b.startedAt}
