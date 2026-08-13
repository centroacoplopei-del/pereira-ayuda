const base=process.env.BASE_URL||"http://localhost:3000";
const url=new URL(base);
if(!["localhost","127.0.0.1"].includes(url.hostname)&&process.env.ALLOW_STAGING_LOAD_TEST!=="true")throw new Error("La prueba solo puede ejecutarse contra local. Para staging define ALLOW_STAGING_LOAD_TEST=true de forma consciente.");
const paths=(process.env.LOAD_PATHS||"/,/necesidades").split(",");const total=Number(process.env.LOAD_REQUESTS||100);const concurrency=Math.min(Number(process.env.LOAD_CONCURRENCY||10),25);let next=0;const times=[];let failures=0;
async function worker(){while(next<total){const i=next++;const path=paths[i%paths.length];const start=performance.now();try{const response=await fetch(new URL(path,url));if(!response.ok)failures++;await response.arrayBuffer()}catch{failures++}times.push(performance.now()-start)}}
await Promise.all(Array.from({length:concurrency},worker));times.sort((a,b)=>a-b);const pct=p=>Math.round(times[Math.min(times.length-1,Math.floor(times.length*p))]||0);console.log(JSON.stringify({base,requests:total,concurrency,failures,p50_ms:pct(.5),p95_ms:pct(.95),max_ms:Math.round(times.at(-1)||0)},null,2));if(failures)process.exitCode=1;
