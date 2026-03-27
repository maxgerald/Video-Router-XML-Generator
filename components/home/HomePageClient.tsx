'use client';

import { useVideohubWorkspace } from './useVideohubWorkspaceState';
import { HomePageView } from './HomePageView';

export function HomePageClient() {
  const workspace = useVideohubWorkspace();
  return <HomePageView {...workspace} />;
}
