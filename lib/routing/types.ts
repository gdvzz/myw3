import type { ReactNode } from "react";

export type LocaleParams = { params: Promise<{ locale: string }>; children?: ReactNode };
export type SlugParams = { params: Promise<{ locale: string; slug: string }> };
export type RootLayoutProps = { children: ReactNode };
