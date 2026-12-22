import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { HackerIntro } from './components/HackerIntro.tsx';
import './index.css';

function Root() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <>
      <App />
      {showIntro && <HackerIntro onFinish={() => setShowIntro(false)} />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Root />);
