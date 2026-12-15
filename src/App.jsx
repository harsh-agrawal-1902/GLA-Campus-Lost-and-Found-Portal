import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import BrowseItems from './pages/BrowseItems';
import ReportItem from './pages/ReportItem';
import ItemDetails from './pages/ItemDetails';
import MyClaims from './pages/MyClaims';

export default function App() {
  const [activePage, setActivePage] = useState('browse');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((nextToast) => {
    setToast({
      id: Date.now(),
      ...nextToast,
    });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      setToast(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleViewDetails = (itemId) => {
    setSelectedItemId(itemId);
    setActivePage('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        hasSelectedItem={selectedItemId !== null}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {activePage === 'browse' && (
          <BrowseItems
            onViewDetails={handleViewDetails}
            onNavigateReport={() => handleNavigate('report')}
          />
        )}

        {activePage === 'report' && (
          <ReportItem
            onToast={showToast}
            onItemCreated={handleViewDetails}
            onCancel={() => handleNavigate('browse')}
          />
        )}

        {activePage === 'details' && (
          <ItemDetails
            itemId={selectedItemId}
            onBack={() => handleNavigate('browse')}
            onNavigateClaims={() => handleNavigate('claims')}
            onToast={showToast}
          />
        )}

        {activePage === 'claims' && (
          <MyClaims onViewItem={handleViewDetails} onToast={showToast} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>GLA University &bull; Campus Lost and Found Portal</span>
          <span>Handover verified exclusively via Campus Help-Desk</span>
        </div>
      </footer>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
