import {useEffect,useRef,useState} from 'react';
import type {Account} from './mobile-types';
import {metricFrame,sameSession} from '../lib/live-metrics.mjs';
export default function useLiveMetrics(accounts:Account[],enabled:boolean){
 const [display,setDisplay]=useState(accounts),shown=useRef(accounts);
 useEffect(()=>{
  const previous=shown.current;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const changed=accounts.some(target=>{const old=previous.find(a=>a.id===target.id);return sameSession(old,target)&&['xp','xpPokemon','earnedGold'].some(key=>(old as any)[key]!==(target as any)[key])});
  if(!enabled||reduce||document.hidden||!previous.length||!changed){shown.current=accounts;setDisplay(accounts);return}
  const from=new Map(previous.map(a=>[a.id,a]));let frame=0,last=0;const start=performance.now();
  const tick=(now:number)=>{
   const progress=Math.min(1,(now-start)/1100);
   if(now-last>=33||progress===1){
    last=now;const next=accounts.map(target=>{const old=from.get(target.id);if(!sameSession(old,target))return target;const values=Object.fromEntries(['xp','xpPokemon','earnedGold'].map(key=>[key,Number.isFinite((target as any)[key])?metricFrame((old as any)[key],(target as any)[key],progress):(target as any)[key]]));return {...target,...values}});
    shown.current=next;setDisplay(next);
   }
   if(progress<1)frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[accounts,enabled]);
 return display;
}
