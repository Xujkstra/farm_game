import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import App from './App.tsx';
import Farm from './pages/Farm';
import Event from './pages/EventPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <Routes>
        <Route path="/" element={<App />}>
          {/* <Route index element={<HomePage />} /> / 显示 HomePage */}
          <Route path="farm" element={<Farm />} /> {/* /farm */}
          <Route path="event" element={<Event />} /> {/* /event */}
        </Route>
      </Routes>
    </Router>
  </StrictMode>
);