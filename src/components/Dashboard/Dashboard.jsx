/**
 * ==============================================
 * Dashboard.jsx — หน้าแดชบอร์ด (ภาพรวมระบบ)
 * ==============================================
 * แสดงข้อมูลสรุปทั้งหมดของระบบ CostyCraft:
 * - การ์ดสถิติ: จำนวนเมนู, วัตถุดิบ, ผลคำนวณ, ต้นทุนเฉลี่ย
 * - รายการคำนวณล่าสุด (เรียงตามวันที่ล่าสุด)
 * - สรุปภาพรวมต้นทุนและกำไร
 */

import { useMemo } from 'react';
import {
  LayoutDashboard,
  Package,
  BookOpen,
  Calculator,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import './Dashboard.css';

export default function Dashboard() {
  // ---------- ดึงข้อมูลจาก Context ----------
  const { recipes, ingredients, mixedIngredients, calculations, getCategoryName } = useAppContext();

  // ---------- คำนวณจำนวนวัตถุดิบทั้งหมด (เดี่ยว + ผสม) ----------
  const totalIngredients = ingredients.length + mixedIngredients.length;

  // ---------- คำนวณข้อมูลสรุปจากผลการคำนวณ ----------
  const summaryData = useMemo(() => {
    if (calculations.length === 0) {
      return { avgCost: 0, avgProfit: 0, avgMargin: 0, totalRevenue: 0 };
    }

    // รวมต้นทุน กำไร และอัตรากำไรทั้งหมด
    const totalCost = calculations.reduce((sum, calc) => sum + (calc.totalCost || 0), 0);
    const totalProfit = calculations.reduce((sum, calc) => sum + (calc.profit || 0), 0);
    const totalMargin = calculations.reduce((sum, calc) => sum + (calc.profitMargin || 0), 0);
    const totalRevenue = calculations.reduce((sum, calc) => sum + (calc.sellingPrice || 0), 0);

    return {
      avgCost: totalCost / calculations.length,
      avgProfit: totalProfit / calculations.length,
      avgMargin: totalMargin / calculations.length,
      totalRevenue,
    };
  }, [calculations]);

  // ---------- เรียงผลคำนวณตามวันที่ล่าสุด (5 รายการ) ----------
  const recentCalculations = useMemo(() => {
    return [...calculations]
      .sort((a, b) => new Date(b.calculatedAt) - new Date(a.calculatedAt))
      .slice(0, 5);
  }, [calculations]);

  /**
   * ฟังก์ชันแปลงวันที่เป็นรูปแบบภาษาไทย
   * @param {string} dateStr - วันที่ในรูปแบบ ISO string
   * @returns {string} วันที่ในรูปแบบไทย เช่น "4 ก.ค. 2026 10:30"
   */
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  /**
   * ฟังก์ชันแสดงจำนวนเงินในรูปแบบสกุลเงินบาท
   * @param {number} amount - จำนวนเงิน
   * @returns {string} จำนวนเงินพร้อมสัญลักษณ์ ฿
   */
  const formatCurrency = (amount) => {
    return `฿${amount.toFixed(2)}`;
  };

  return (
    <div className="dashboard animate-in">
      {/* ---------- หัวข้อหน้า ---------- */}
      <div className="page-header">
        <h1>
          <LayoutDashboard size={28} className="header-icon" />
          แดชบอร์ด
        </h1>
        <p>ภาพรวมข้อมูลระบบคำนวณต้นทุนสินค้า CostyCraft</p>
      </div>

      {/* ---------- การ์ดสถิติ 4 ใบ ---------- */}
      <div className="stat-cards">
        {/* การ์ด: จำนวนเมนูทั้งหมด */}
        <div className="stat-card">
          <div className="stat-icon blue">
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <h3>{recipes.length}</h3>
            <p>เมนูทั้งหมด</p>
          </div>
        </div>

        {/* การ์ด: จำนวนวัตถุดิบทั้งหมด */}
        <div className="stat-card">
          <div className="stat-icon green">
            <Package size={24} />
          </div>
          <div className="stat-info">
            <h3>{totalIngredients}</h3>
            <p>วัตถุดิบทั้งหมด</p>
          </div>
        </div>

        {/* การ์ด: จำนวนผลการคำนวณ */}
        <div className="stat-card">
          <div className="stat-icon amber">
            <Calculator size={24} />
          </div>
          <div className="stat-info">
            <h3>{calculations.length}</h3>
            <p>ผลการคำนวณ</p>
          </div>
        </div>

        {/* การ์ด: ต้นทุนเฉลี่ย */}
        <div className="stat-card">
          <div className="stat-icon purple">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(summaryData.avgCost)}</h3>
            <p>ต้นทุนเฉลี่ย</p>
          </div>
        </div>
      </div>

      {/* ---------- เนื้อหาหลัก: แบ่ง 2 คอลัมน์ ---------- */}
      <div className="dashboard-grid">
        {/* ---------- คอลัมน์ซ้าย: รายการคำนวณล่าสุด ---------- */}
        <div className="card dashboard-recent">
          <div className="card-header">
            <h2 className="card-title">
              <Clock size={18} />
              รายการคำนวณล่าสุด
            </h2>
            <span className="badge badge-blue">{calculations.length} รายการ</span>
          </div>

          {recentCalculations.length > 0 ? (
            <div className="recent-list">
              {recentCalculations.map((calc) => (
                <div key={calc.id} className="recent-item">
                  {/* ข้อมูลชื่อเมนูและประเภท */}
                  <div className="recent-item-info">
                    <h4>{calc.recipeName}</h4>
                    <span className="text-secondary">
                      {getCategoryName(calc.categoryId)}
                    </span>
                  </div>

                  {/* ข้อมูลต้นทุนและราคาขาย */}
                  <div className="recent-item-costs">
                    <div className="cost-row">
                      <span className="cost-label">ต้นทุน</span>
                      <span className="cost-value">{formatCurrency(calc.totalCost)}</span>
                    </div>
                    <div className="cost-row">
                      <span className="cost-label">ราคาขาย</span>
                      <span className="cost-value text-green">
                        {formatCurrency(calc.sellingPrice)}
                      </span>
                    </div>
                  </div>

                  {/* กำไรและวันที่ */}
                  <div className="recent-item-meta">
                    <span className="badge badge-green">
                      กำไร {formatCurrency(calc.profit)}
                    </span>
                    <span className="recent-date">{formatDate(calc.calculatedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* แสดงข้อความเมื่อยังไม่มีข้อมูล */
            <div className="empty-state">
              <Calculator size={48} />
              <h3>ยังไม่มีผลการคำนวณ</h3>
              <p>เริ่มคำนวณต้นทุนสินค้าเพื่อดูผลลัพธ์ที่นี่</p>
            </div>
          )}
        </div>

        {/* ---------- คอลัมน์ขวา: สรุปภาพรวม ---------- */}
        <div className="dashboard-sidebar">
          {/* การ์ดสรุปกำไรเฉลี่ย */}
          <div className="card summary-card">
            <div className="card-header">
              <h2 className="card-title">
                <TrendingUp size={18} />
                สรุปภาพรวม
              </h2>
            </div>

            <div className="summary-items">
              {/* ต้นทุนเฉลี่ย */}
              <div className="summary-row">
                <span className="summary-label">ต้นทุนเฉลี่ยต่อเมนู</span>
                <span className="summary-value">
                  {formatCurrency(summaryData.avgCost)}
                </span>
              </div>

              {/* กำไรเฉลี่ย */}
              <div className="summary-row">
                <span className="summary-label">กำไรเฉลี่ยต่อเมนู</span>
                <span className="summary-value text-green">
                  {formatCurrency(summaryData.avgProfit)}
                </span>
              </div>

              {/* อัตรากำไรเฉลี่ย */}
              <div className="summary-row">
                <span className="summary-label">อัตรากำไรเฉลี่ย</span>
                <span className="summary-value text-blue">
                  {summaryData.avgMargin.toFixed(1)}%
                </span>
              </div>

              {/* เส้นแบ่ง */}
              <div className="summary-divider" />

              {/* รายได้รวม */}
              <div className="summary-row summary-total">
                <span className="summary-label">รายได้รวมทั้งหมด</span>
                <span className="summary-value text-blue">
                  {formatCurrency(summaryData.totalRevenue)}
                </span>
              </div>
            </div>
          </div>

          {/* การ์ดสรุปจำนวนข้อมูล */}
          <div className="card summary-card">
            <div className="card-header">
              <h2 className="card-title">
                <Package size={18} />
                ข้อมูลในระบบ
              </h2>
            </div>

            <div className="summary-items">
              <div className="summary-row">
                <span className="summary-label">วัตถุดิบเดี่ยว</span>
                <span className="summary-value">{ingredients.length} รายการ</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">วัตถุดิบผสม</span>
                <span className="summary-value">{mixedIngredients.length} รายการ</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">สูตรเมนู</span>
                <span className="summary-value">{recipes.length} สูตร</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">ผลคำนวณต้นทุน</span>
                <span className="summary-value">{calculations.length} ครั้ง</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
