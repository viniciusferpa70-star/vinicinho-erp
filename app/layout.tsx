import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'André Roscas ERP', description: 'Gestão completa de vendas, recebimentos, despesas e produtos.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
