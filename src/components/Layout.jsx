import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import CartBar from './CartBar';
import BudgetWatcher from './BudgetWatcher';
import Chatbot from './Chatbot';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [pathname]);
  return null;
}

// Shell for every page behind login: navbar, cart bar, chatbot.
export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <CartBar />
      <BudgetWatcher />
      <Chatbot />
    </>
  );
}
