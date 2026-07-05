/**
 * ==============================================
 * Sidebar.jsx — เมนูนำทางด้านซ้าย (Sidebar Navigation)
 * ==============================================
 * แสดงเมนูหลักของระบบ ผู้ใช้สามารถคลิกเพื่อสลับหน้าต่าง ๆ
 * รองรับการย่อ/ขยายบนหน้าจอมือถือ
 */

import { 
  LayoutDashboard,   // ไอคอน Dashboard
  Tags,              // ไอคอน ประเภทเมนู
  Package,           // ไอคอน วัตถุดิบ
  BookOpen,          // ไอคอน สูตรสินค้า
  Calculator,        // ไอคอน คำนวณต้นทุน
  FileText,          // ไอคอน รายงาน
  ChefHat,           // ไอคอน โลโก้
  X,                 // ไอคอน ปิด (สำหรับมือถือ)
} from 'lucide-react';
import './Sidebar.css';

// ---------- รายการเมนูทั้งหมด ----------
const menuItems = [
  { id: 'dashboard',    label: 'แดชบอร์ด',           icon: LayoutDashboard },
  { id: 'categories',   label: 'ประเภทเมนู',         icon: Tags },
  { id: 'ingredients',  label: 'วัตถุดิบ',            icon: Package },
  { id: 'recipes',      label: 'สูตรสินค้า',          icon: BookOpen },
  { id: 'calculator',   label: 'คำนวณต้นทุน',        icon: Calculator },
  { id: 'reports',      label: 'รายงาน',             icon: FileText },
];

/**
 * Sidebar Component
 * @param {string} activePage - หน้าปัจจุบันที่กำลังแสดง
 * @param {function} onPageChange - ฟังก์ชันเปลี่ยนหน้า
 * @param {boolean} isOpen - สถานะเปิด/ปิด (สำหรับมือถือ)
 * @param {function} onClose - ฟังก์ชันปิด Sidebar (สำหรับมือถือ)
 */
export default function Sidebar({ activePage, onPageChange, isOpen, onClose }) {
  return (
    <>
      {/* พื้นหลังมืดเมื่อเปิด Sidebar บนมือถือ */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* ---------- โลโก้และชื่อระบบ ---------- */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ChefHat size={24} />
          </div>
          <div className="brand-text">
            <h1>CostyCraft</h1>
            <span>ระบบคำนวณต้นทุน</span>
          </div>
          {/* ปุ่มปิดบนมือถือ */}
          <button className="sidebar-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* ---------- รายการเมนู ---------- */}
        <nav className="sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            
            return (
              <button
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onPageChange(item.id);
                  onClose(); // ปิด Sidebar อัตโนมัติบนมือถือ
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ---------- ข้อความด้านล่าง ---------- */}
        <div className="sidebar-footer">
          <p>CostyCraft v1.0</p>
          <p>พัฒนาโดย  นายอัมรอน  ซาและ</p>
        </div>
      </aside>
    </>
  );
}
