import React from 'react';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import FloatingSupport from './FloatingSupport';

export default function StoreLayout({ children, announcementVariant = 'default', hideFooter = false, extraBottomPad = false }) {
  return (
    <div className={`min-h-screen flex flex-col woven-ground ${extraBottomPad ? 'pb-20 lg:pb-0' : ''}`}>
      <AnnouncementBar variant={announcementVariant} />
      <Header />
      <main className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
      <FloatingSupport />
    </div>
  );
}
