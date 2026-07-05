/**
 * ==============================================
 * main.jsx — จุดเริ่มต้นของแอปพลิเคชัน (Entry Point)
 * ==============================================
 * ไฟล์นี้ทำหน้าที่ render App component ลงใน DOM
 * และครอบด้วย AppProvider เพื่อให้ทุก Component เข้าถึงข้อมูลผ่าน Context ได้
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './context/AppContext.jsx';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* AppProvider ครอบทั้งแอป เพื่อให้ทุก Component เข้าถึงข้อมูลได้ */}
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
);
