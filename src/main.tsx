import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { HackerIntro } from './components/HackerIntro.tsx';
import './index.css';

const INTRO_SEEN_KEY = 'siakad-guard:intro-seen';

function hasSeenIntro() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Storage can be unavailable (e.g. privacy mode); the intro simply shows again.
  }
}

function Root() {
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());

  const handleIntroFinish = () => {
    markIntroSeen();
    setShowIntro(false);
  };

  return (
    <>
      <App />
      {showIntro && <HackerIntro onFinish={handleIntroFinish} />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Root />);
