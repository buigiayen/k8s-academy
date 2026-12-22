"use client";
import Link from "next/link";import {usePathname} from "next/navigation";
export default function SiteNav(){const p=usePathname();return <nav aria-label="Điều hướng chính">{[{href:"/learn",label:"Lộ trình học",icon:"▤"},{href:"/reference",label:"Tra cứu",icon:"⌕"},{href:"/labs",label:"Phòng thực hành",icon:"▧"}].map(i=><Link key={i.href} href={i.href} aria-current={p.startsWith(i.href)?"page":undefined}><span aria-hidden="true">{i.icon}</span>{i.label}</Link>)}</nav>;}
