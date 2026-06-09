import "altopath/styles/globals.css";

import { type Metadata } from "next";

import { TRPCReactProvider } from "altopath/trpc/react";

export const metadata: Metadata = {
  title: "Costos Pro | Libreria e Imprenta",
  description: "Sistema de costos, punto de equilibrio y presupuestos.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </body>
    </html>
  );
}
