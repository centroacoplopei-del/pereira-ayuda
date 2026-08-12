import {STATUS,NEED_STATUS} from "@/lib/config"; import type {CenterStatus,NeedStatus} from "@/types/database";
export function StatusBadge({status}:{status:CenterStatus}){const s=STATUS[status];return <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black ${s.className}`}><span aria-hidden>{s.dot}</span>{s.label}</span>}
export function NeedBadge({status}:{status:NeedStatus}){const s=NEED_STATUS[status];return <span className="text-sm font-bold"><span aria-hidden>{s.dot}</span> {s.label}</span>}
