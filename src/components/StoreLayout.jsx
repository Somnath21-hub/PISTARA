import React from 'react';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import FloatingSupport from './FloatingSupport';

export default function StoreLayout({ children, announcementVariant = 'default', hideFooter = false, extraBottomPad = false }) {
  return (
    <div className={`min-h-screen flex flex-col woven-ground overflow-x-clip ${extraBottomPad ? 'pb-20 lg:pb-0' : ''}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded focus:bg-light-primary focus:text-light-on-primary focus:text-label-md focus:shadow-lg"
      >
        Skip to main content
      </a>
      <AnnouncementBar variant={announcementVariant} />
      <Header />
      <main id="main-content" className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
      <FloatingSupport />
    </div>
  );
}
