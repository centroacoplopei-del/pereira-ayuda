import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000"), title:{default:"Pereira Ayuda | Centros y necesidades",template:"%s | Pereira Ayuda"}, description:"Consulta centros de acopio, necesidades y puntos de ayuda en Pereira.", openGraph:{title:"Pereira Ayuda",description:"Información comunitaria para coordinar ayuda donde más se necesita.",type:"website",locale:"es_CO"} };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
