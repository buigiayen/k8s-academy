import {describe,it,expect} from "vitest";
import {initialModel,transition,isComplete,type Reconciliation,type Rollout,type Service,type Scheduling} from "../../apps/web/src/components/animations/models";
const step=(m:ReturnType<typeof initialModel>)=>transition(m,{type:"step"});
describe("reconciliation",()=>{
 it("observe then adjusts exactly one Pod; preserves immutable input",()=>{const start=initialModel("reconciliation") as Reconciliation;const observed=step(start) as Reconciliation;expect(observed.current).toBe(2);expect(observed.phase).toBe("change");expect(step(observed)).toMatchObject({current:3,phase:"observe"});expect(start.current).toBe(2);});
 it("supports zero replicas and self healing without negative Pod counts",()=>{let m=transition(initialModel("reconciliation"),{type:"desired",value:0});for(let i=0;i<8;i++)m=step(m);expect(m).toMatchObject({current:0,phase:"settled"});expect(transition(m,{type:"failPod"})).toMatchObject({current:0,phase:"observe"});});
 it("returns to desired count after a Pod failure",()=>{let m=initialModel("reconciliation");for(let i=0;i<4;i++)m=step(m);m=transition(m,{type:"failPod"});expect(isComplete(m)).toBe(false);for(let i=0;i<4;i++)m=step(m);expect(m).toMatchObject({current:3,phase:"settled"});});
});
describe("Service",()=>{
 it("never selects an unready endpoint",()=>{let m=initialModel("service") as Service;for(let i=0;i<8;i++){m=step(m) as Service;expect([0,1]).toContain(m.target);}expect(m.requests).toBe(8);});
 it("has no target when all endpoints are unready",()=>{let m=initialModel("service");m=transition(m,{type:"readiness",index:0});m=transition(m,{type:"readiness",index:1});expect(step(m)).toMatchObject({target:null,requests:1});});
});
describe("rolling update",()=>{
 it("keeps maxSurge=1 and maxUnavailable=0 throughout update",()=>{let m=initialModel("rollout") as Rollout;for(let i=0;i<20;i++){m=step(m) as Rollout;expect(m.old+m.next).toBeLessThanOrEqual(4);expect(m.old+m.ready).toBeGreaterThanOrEqual(3);}expect(m).toMatchObject({old:0,next:3,ready:3});expect(isComplete(m)).toBe(true);});
 it("stalls safely on failed readiness then resumes on recovery",()=>{let m=transition(initialModel("rollout"),{type:"healthy",value:false});m=step(m);for(let i=0;i<5;i++)m=step(m);expect(m).toMatchObject({old:3,next:1,ready:0});m=transition(m,{type:"healthy",value:true});for(let i=0;i<15;i++)m=step(m);expect(isComplete(m)).toBe(true);});
});
describe("scheduling",()=>{
 it("never allocates more than remaining CPU",()=>{let m=initialModel("scheduling") as Scheduling;for(let i=0;i<3;i++)m=step(m) as Scheduling;expect(m.placements).toEqual([0,0,1]);expect(m.remaining).toEqual([200,100]);expect(isComplete(m)).toBe(true);});
 it("marks oversized requests Pending and resets placement when request changes",()=>{let m=transition(initialModel("scheduling"),{type:"request",value:1200});m=step(m);expect(m).toMatchObject({placements:[null],remaining:[1000,500]});m=transition(m,{type:"request",value:500});expect(m).toMatchObject({placements:[],request:500});m=step(m);expect(m).toMatchObject({placements:[0],remaining:[500,500]});});
});
