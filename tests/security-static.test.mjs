import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {join} from "node:path";

async function files(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?files(join(dir,e.name)):[join(dir,e.name)]))).flat()}

test("no se expone service role en el código cliente",async()=>{const source=(await Promise.all((await files("src")).map(p=>readFile(p,"utf8")))).join("\n");assert.doesNotMatch(source,/NEXT_PUBLIC_.*SERVICE_ROLE|SUPABASE_SERVICE_ROLE_KEY/)});
test("las lecturas públicas tienen caché y etiquetas",async()=>{const source=await readFile("src/lib/data.ts","utf8");assert.match(source,/cacheLife/);assert.match(source,/cacheTag\("centers"/);assert.doesNotMatch(source,/\.select\("\*"\)/)});
test("las acciones administrativas verifican rol en servidor",async()=>{const source=await readFile("src/app/actions.ts","utf8");for(const name of ["verifyCenter","updateCenterStatus","updateNeedStatus","createCenter"]){const start=source.indexOf(`function ${name}`);assert.notEqual(start,-1);assert.match(source.slice(start,start+900),/requireStaff\(/)}});
test("las tablas públicas tienen RLS en migraciones",async()=>{const source=(await Promise.all((await files("supabase/migrations")).map(p=>readFile(p,"utf8")))).join("\n");for(const table of ["profiles","centers","categories","center_needs","citizen_reports","center_submissions","announcements","audit_logs"]){assert.match(source,new RegExp(`alter table public\\.${table} enable row level security`,`i`))}});
