/**
 * ==============================================
 * App.jsx — โครงสร้างหลักของแอปพลิเคชัน (App Shell)
 * ==============================================
 * ทำหน้าที่จัดการ:
 * 1. แสดง Sidebar (เมนูด้านซ้าย)
 * 2. สลับหน้าจอ (Page Routing) ตามเมนูที่เลือก
 * 3. แสดงปุ่มเปิดเมนูบนมือถือ
 */

import { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import Categories from './components/Categories/Categories';
import Ingredients from './components/Ingredients/Ingredients';
import Recipes from './components/Recipes/Recipes';
import CostCalculator from './components/Calculator/Calculator';
import Reports from './components/Reports/Reports';
import './App.css';

export default function App() {
  // ---------- State: หน้าปัจจุบัน ----------
  const [activePage, setActivePage] = useState('dashboard');
  
  // ---------- State: สถานะเปิด/ปิด Sidebar (สำหรับมือถือ) ----------
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /**
   * ฟังก์ชันเลือก Component ที่จะแสดงตามหน้าที่เลือก
   * เมื่อเพิ่มหน้าใหม่ ให้เพิ่ม case ที่นี่
   */
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':   return <Dashboard />;
      case 'categories':  return <Categories />;
      case 'ingredients': return <Ingredients />;
      case 'recipes':     return <Recipes />;
      case 'calculator':  return <CostCalculator onPageChange={setActivePage} />;
      case 'reports':     return <Reports onPageChange={setActivePage} />;
      default:            return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      {/* เมนูด้านซ้าย (Sidebar) */}
      <Sidebar
        activePage={activePage}
        onPageChange={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* เนื้อหาหลัก (Main Content) */}
      <main className="main-content">
        {/* ปุ่มเปิดเมนูบนมือถือ */}
        <button
          className="mobile-menu-btn no-print"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={24} />
        </button>

        {/* แสดงหน้าที่เลือก */}
        {renderPage()}
      </main>
    </div>
  );
}
