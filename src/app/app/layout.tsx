import React from 'react';
import type { Metadata } from 'next';
import { Sidebar } from '@/components/sidebar';
import { UserHeader } from '@/components/user-header';
import { ViewerModal } from '@/components/viewer-modal';

export const metadata: Metadata = {
  title: 'Workspace | TrafiLoop.org',
  description: 'Zero-reload multi-platform traffic and social engagement exchange workspace.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-16 lg:pb-0">
        <UserHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Persistent Zero-Reload Viewer Modal for Active Session */}
      <ViewerModal />
    </div>
  );
}
