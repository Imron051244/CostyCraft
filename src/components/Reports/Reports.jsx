/**
 * ==============================================
 * Reports.jsx — หน้ารายงานผลการคำนวณต้นทุน
 * ==============================================
 * แสดงผลการคำนวณทั้งหมดในรูปแบบตาราง
 * - กรองตามประเภทสินค้า
 * - ค้นหาตามชื่อสินค้า
 * - แสดงสถิติสรุป (stat cards)
 * - พิมพ์รายงาน / ส่งออก CSV
 * - ลบผลการคำนวณ
 */

import { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import {
  Calculator,
  FileText,
  Printer,
  Download,
  Trash2,
  Search,
  X,
  TrendingUp,
  DollarSign,
  BarChart3,
  Pencil,
} from 'lucide-react';
import './Reports.css';

export default function Reports({ onPageChange }) {
  // ---------- ดึงข้อมูลจาก Context ----------
  const { categories, calculations, getCategoryName, deleteCalculation, setEditingCalculation } = useAppContext();

  // ---------- State สำหรับการค้นหาและกรอง ----------
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // ---------- State สำหรับการเลือกหลายรายการ (Bulk Selection) ----------
  const [selectedCalcIds, setSelectedCalcIds] = useState([]);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);

  // รีเซ็ตการเลือกรายการเมื่อมีการพิมพ์ค้นหาหรือเปลี่ยนตัวกรองประเภท
  useEffect(() => {
    setSelectedCalcIds([]);
  }, [searchQuery, filterCategory]);

  // ---------- กรองผลการคำนวณตามเงื่อนไข ----------
  const filteredCalculations = useMemo(() => {
    return calculations.filter(calc => {
      // กรองตามประเภท
      const matchCategory = !filterCategory || calc.categoryId === filterCategory;
      // กรองตามคำค้นหา
      const matchSearch = !searchQuery ||
        calc.recipeName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [calculations, filterCategory, searchQuery]);

  // ---------- เรียงลำดับข้อมูลสำหรับการแสดงผลและการพิมพ์ (กลุ่มตามประเภท -> ชื่อ) ----------
  const sortedCalculations = useMemo(() => {
    return [...filteredCalculations].sort((a, b) => {
      const catA = getCategoryName(a.categoryId);
      const catB = getCategoryName(b.categoryId);
      const catCompare = catA.localeCompare(catB, 'th');
      if (catCompare !== 0) return catCompare;
      return a.recipeName.localeCompare(b.recipeName, 'th');
    });
  }, [filteredCalculations, getCategoryName]);

  // ---------- กรองรายการเฉพาะที่ถูกเลือกสำหรับพิมพ์/ส่งออก (หากไม่มีการเลือก ให้ใช้ทั้งหมด) ----------
  const calculationsToProcess = useMemo(() => {
    if (selectedCalcIds.length > 0) {
      return sortedCalculations.filter(c => selectedCalcIds.includes(c.id));
    }
    return sortedCalculations;
  }, [sortedCalculations, selectedCalcIds]);

  // ---------- คำนวณสถิติสรุปเฉพาะชุดข้อมูลที่นำมาประมวลผลสำหรับพิมพ์ ----------
  const printStats = useMemo(() => {
    const count = calculationsToProcess.length;
    if (count === 0) {
      return { count: 0, avgCost: 0, avgMargin: 0, avgSellingPrice: 0 };
    }

    const totalCost = calculationsToProcess.reduce((sum, c) => sum + (c.totalCost || 0), 0);
    const totalMargin = calculationsToProcess.reduce((sum, c) => sum + (c.profitMargin || 0), 0);
    const totalSellingPrice = calculationsToProcess.reduce((sum, c) => sum + (c.sellingPrice || 0), 0);

    return {
      count,
      avgCost: totalCost / count,
      avgMargin: totalMargin / count,
      avgSellingPrice: totalSellingPrice / count,
    };
  }, [calculationsToProcess]);

  // ---------- คำนวณสถิติสรุป ----------
  const stats = useMemo(() => {
    const count = filteredCalculations.length;
    if (count === 0) {
      return { count: 0, avgCost: 0, avgMargin: 0, avgSellingPrice: 0 };
    }

    const totalCost = filteredCalculations.reduce((sum, c) => sum + (c.totalCost || 0), 0);
    const totalMargin = filteredCalculations.reduce((sum, c) => sum + (c.profitMargin || 0), 0);
    const totalSellingPrice = filteredCalculations.reduce((sum, c) => sum + (c.sellingPrice || 0), 0);

    return {
      count,
      avgCost: totalCost / count,
      avgMargin: totalMargin / count,
      avgSellingPrice: totalSellingPrice / count,
    };
  }, [filteredCalculations]);

  // ---------- ฟอร์แมตตัวเลขเป็นสกุลเงิน ----------
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value || 0);
  };

  // ---------- ฟอร์แมตวันที่ ----------
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ---------- พิมพ์รายงาน ----------
  const handlePrint = () => {
    window.print();
  };

  // ---------- ส่งออกเป็น CSV ----------
  const handleExportCSV = () => {
    // หัวข้อคอลัมน์ภาษาไทย
    const headers = [
      'ชื่อเมนูสินค้า',
      'ประเภทสินค้า',
      'ราคาขาย (฿)',
      'ต้นทุนรวม (A) (฿)',
      'กำไรสุทธิ (B - A) (฿)',
      'อัตรากำไร (%)',
      'ราคาขายแนะนำ (B) (฿)',
      'วันที่บันทึก',
    ];

    // แปลงข้อมูลเป็นแถว CSV (กรองเฉพาะที่เลือกหากมีการเลือก)
    const rows = calculationsToProcess.map(calc => {
      const A = calc.totalCost || 0;
      const B = calc.recommendedPrice || calc.sellingPrice || 0;
      const profitB_A = B - A;
      return [
        calc.recipeName,
        getCategoryName(calc.categoryId),
        (calc.sellingPrice || 0).toFixed(2),
        A.toFixed(2),
        profitB_A.toFixed(2),
        (calc.profitMargin || 0).toFixed(1),
        B.toFixed(2),
        calc.calculatedAt ? new Date(calc.calculatedAt).toLocaleString('th-TH') : '-',
      ];
    });

    // รวมหัวข้อและข้อมูล
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    // เพิ่ม BOM สำหรับ Excel รองรับภาษาไทย
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });

    // สร้างลิงก์ดาวน์โหลด
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `รายงานต้นทุน_CostyCraft_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ---------- ลบผลการคำนวณ ----------
  const handleDelete = (id) => {
    deleteCalculation(id);
    setSelectedCalcIds(prev => prev.filter(x => x !== id));
  };

  // ---------- แก้ไขผลการคำนวณ ----------
  const handleEdit = (calc) => {
    setEditingCalculation(calc);
    if (onPageChange) {
      onPageChange('calculator');
    }
  };

  // ---------- ฟังก์ชันการเลือกหลายรายการ (Bulk Actions) ----------
  const handleSelectCalc = (id) => {
    setSelectedCalcIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllCalcs = () => {
    const allIds = sortedCalculations.map(c => c.id);
    const allChecked = allIds.every(id => selectedCalcIds.includes(id));
    if (allChecked) {
      setSelectedCalcIds(prev => prev.filter(id => !allIds.includes(id)));
    } else {
      setSelectedCalcIds(prev => [...new Set([...prev, ...allIds])]);
    }
  };

  const handleBulkDeleteConfirm = () => {
    selectedCalcIds.forEach(id => deleteCalculation(id));
    setSelectedCalcIds([]);
    setShowBulkDeleteConfirm(false);
  };

  return (
    <div className="animate-in">
      {/* ==================== หัวรายงานสำหรับพิมพ์เท่านั้น (Print-Only Header) ==================== */}
      <div className="print-only report-print-header">
        <div className="report-print-brand">
          <h2>CostyCraft</h2>
          <span>ระบบบริหารจัดการและคำนวณต้นทุนสินค้า</span>
        </div>
        <div className="report-print-title">
          <h1>รายงานสรุปต้นทุนสินค้าและราคาขายแนะนำ</h1>
          <p>พิมพ์เมื่อวันที่: {formatDate(new Date().toISOString())}</p>
        </div>
        <div className="report-print-summary-grid">
          <div className="summary-print-item">
            <span className="label">จำนวนสินค้าทั้งหมด</span>
            <span className="value text-bold">{printStats.count} รายการ</span>
          </div>
          <div className="summary-print-item">
            <span className="label">ต้นทุนรวมเฉลี่ย</span>
            <span className="value text-bold text-blue">{formatCurrency(printStats.avgCost)} ฿</span>
          </div>
          <div className="summary-print-item">
            <span className="label">อัตรากำไรเฉลี่ย</span>
            <span className="value text-bold text-green">{printStats.avgMargin.toFixed(1)}%</span>
          </div>
          <div className="summary-print-item">
            <span className="label">ราคาขายแนะนำเฉลี่ย</span>
            <span className="value text-bold text-purple">{formatCurrency(printStats.avgSellingPrice)} ฿</span>
          </div>
        </div>
        <div className="print-only report-print-notes" style={{
          fontSize: '0.8rem',
          color: '#475569',
          background: '#f1f5f9',
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid #e2e8f0',
          marginBottom: '16px',
          textAlign: 'center',
          lineHeight: '1.4'
        }}>
          <strong>💡 สูตรคำนวณในตาราง:</strong> ต้นทุนรวม (A) = วัตถุดิบ + บรรจุภัณฑ์ | ราคาขายแนะนำ (B) = คำนวณจากเปอร์เซ็นต์อัตรากำไรขั้นต้น (Margin) | กำไรสุทธิ (B - A) = ราคาขายแนะนำ - ต้นทุนรวม
        </div>
      </div>

      {/* ---------- หัวข้อหน้า (แสดงเฉพาะบนจอภาพ) ---------- */}
      <div className="page-header no-print">
        <h1>รายงาน</h1>
        <p>สรุปผลการคำนวณต้นทุนทั้งหมดพร้อมพิมพ์และส่งออกข้อมูล</p>
      </div>

      {/* ---------- การ์ดสถิติ (แสดงเฉพาะบนจอภาพ) ---------- */}
      <div className="stat-cards no-print">
        {/* จำนวนสินค้าที่คำนวณ */}
        <div className="stat-card">
          <div className="stat-icon blue">
            <Calculator size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.count}</h3>
            <p>สินค้าที่คำนวณ</p>
          </div>
        </div>

        {/* ต้นทุนเฉลี่ย */}
        <div className="stat-card">
          <div className="stat-icon amber">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(stats.avgCost)} ฿</h3>
            <p>ต้นทุนเฉลี่ย</p>
          </div>
        </div>

        {/* อัตรากำไรเฉลี่ย */}
        <div className="stat-card">
          <div className="stat-icon green">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.avgMargin.toFixed(1)}%</h3>
            <p>อัตรากำไรเฉลี่ย</p>
          </div>
        </div>

        {/* ราคาขายเฉลี่ย */}
        <div className="stat-card">
          <div className="stat-icon purple">
            <BarChart3 size={24} />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(stats.avgSellingPrice)} ฿</h3>
            <p>ราคาขายเฉลี่ย</p>
          </div>
        </div>
      </div>

      {/* ---------- แถบเครื่องมือ ---------- */}
      <div className="toolbar no-print">
        <div className="reports-toolbar-left">
          {/* ช่องค้นหา */}
          <div className="reports-search">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="ค้นหาชื่อสินค้า..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="clear-icon"
                onClick={() => setSearchQuery('')}
                title="ล้างคำค้นหา"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* ตัวกรองประเภท */}
          <div className="reports-filter">
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
            >
              <option value="">ทุกประเภท</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="reports-toolbar-right">
          {/* ปุ่มพิมพ์ */}
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Printer size={16} />
            พิมพ์รายงาน
          </button>

          {/* ปุ่มส่งออก CSV */}
          <button className="btn btn-primary" onClick={handleExportCSV}>
            <Download size={16} />
            ส่งออก CSV
          </button>
        </div>
      </div>

      {/* ---------- แถบคำสั่งกลุ่ม (Bulk Actions Bar) ---------- */}
      {selectedCalcIds.length > 0 && (
        <div className="bulk-actions-bar animate-in no-print">
          <span>
            เลือกรายการรายงานอยู่: {selectedCalcIds.length} รายการ
          </span>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => setShowBulkDeleteConfirm(true)}
          >
            <Trash2 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            ลบรายการที่เลือก
          </button>
        </div>
      )}

      {/* ---------- ตารางผลการคำนวณ ---------- */}
      {sortedCalculations.length > 0 ? (
        <div className="reports-table-wrap">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }} className="no-print">
                    <input
                      type="checkbox"
                      checked={sortedCalculations.length > 0 && sortedCalculations.every(c => selectedCalcIds.includes(c.id))}
                      onChange={handleSelectAllCalcs}
                    />
                  </th>
                  <th>ชื่อเมนูสินค้า</th>
                  <th>ประเภทสินค้า</th>
                  <th className="col-money">ราคาขาย</th>
                  <th className="col-money text-bold">ต้นทุนรวม (A)</th>
                  <th className="col-money text-bold text-green">กำไรสุทธิ (B - A)</th>
                  <th className="col-percent">อัตรากำไร (%)</th>
                  <th className="col-money text-bold text-blue">ราคาขายแนะนำ (B)</th>
                  <th>วันที่บันทึก</th>
                  <th className="col-actions no-print">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {sortedCalculations.map(calc => {
                  const A = calc.totalCost || 0;
                  const B = calc.recommendedPrice || calc.sellingPrice || 0;
                  const profitB_A = B - A;
                  const isSelected = selectedCalcIds.includes(calc.id);
                  const shouldHideInPrint = selectedCalcIds.length > 0 && !isSelected;
                  return (
                    <tr
                      key={calc.id}
                      className={`${isSelected ? 'row-selected' : ''} ${shouldHideInPrint ? 'no-print' : ''}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelectCalc(calc.id)}
                    >
                      <td style={{ textAlign: 'center', width: '40px' }} className="no-print" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectCalc(calc.id)}
                        />
                      </td>
                      <td className="text-bold">{calc.recipeName}</td>
                      <td>
                        <span className="badge badge-blue">
                          {getCategoryName(calc.categoryId)}
                        </span>
                      </td>
                      <td className="col-money font-mono">
                        {formatCurrency(calc.sellingPrice)} ฿
                      </td>
                      <td className="col-money font-mono text-bold">
                        {formatCurrency(A)} ฿
                      </td>
                      <td className="col-money font-mono text-bold text-green">
                        {formatCurrency(profitB_A)} ฿
                      </td>
                      <td className="col-percent">
                        <span className="badge badge-green">
                          {Number(calc.profitMargin || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className="col-money font-mono text-bold text-blue">
                        {formatCurrency(B)} ฿
                      </td>
                      <td className="col-date">
                        {formatDate(calc.calculatedAt)}
                      </td>
                      <td className="col-actions no-print" onClick={e => e.stopPropagation()}>
                        <button
                          className="btn-icon"
                          onClick={() => handleEdit(calc)}
                          title="แก้ไขผลการคำนวณ"
                          style={{ marginRight: '6px' }}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="btn-icon danger"
                          onClick={() => handleDelete(calc.id)}
                          title="ลบผลการคำนวณ"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* จำนวนรายการ */}
          <div className="reports-count">
            <FileText size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            แสดง {filteredCalculations.length} จาก {calculations.length} รายการ
          </div>

          {/* ==================== ท้ายรายงานสำหรับพิมพ์เท่านั้น (Print-Only Footer) ==================== */}
          <div className="print-only report-print-footer">
            <div className="signature-section">
              <div className="signature-box">
                <p>ลงชื่อ...................................................... ผู้จัดทำรายงาน</p>
                <p>(......................................................)</p>
                <p>ตำแหน่ง......................................................</p>
              </div>
              <div className="signature-box">
                <p>ลงชื่อ...................................................... ผู้อนุมัติรายการ</p>
                <p>(......................................................)</p>
                <p>ตำแหน่ง......................................................</p>
              </div>
            </div>
            <div className="print-page-number">
              รายงานนี้ถูกสร้างขึ้นด้วยระบบคำนวณต้นทุนสินค้า CostyCraft • หน้า 1 จาก 1
            </div>
          </div>
        </div>
      ) : (
        /* แสดงข้อความเมื่อไม่มีข้อมูล */
        <div className="card">
          <div className="empty-state">
            <FileText size={48} />
            <h3>ยังไม่มีผลการคำนวณ</h3>
            <p>เริ่มคำนวณต้นทุนสินค้าในหน้า "คำนวณต้นทุน" แล้วกลับมาดูรายงานที่นี่</p>
          </div>
        </div>
      )}

      {/* ========== Modal: ยืนยันการลบแบบกลุ่ม ========== */}
      {showBulkDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowBulkDeleteConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⚠️ ยืนยันการลบข้อมูล</h2>
              <button className="btn-icon" onClick={() => setShowBulkDeleteConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body text-center" style={{ padding: 'var(--spacing-lg)' }}>
              <div style={{ color: 'var(--color-red)', marginBottom: 'var(--spacing-md)' }}>
                <Trash2 size={48} style={{ display: 'inline-block' }} />
              </div>
              <p style={{ fontSize: '1rem', fontWeight: '600', marginBottom: 'var(--spacing-sm)' }}>
                คุณต้องการลบรายงานผลการคำนวณที่เลือกทั้งหมด &ldquo;{selectedCalcIds.length} รายการ&rdquo; ใช่หรือไม่?
              </p>
              <p className="text-secondary" style={{ fontSize: '0.85rem' }}>
                การดำเนินการนี้จะลบข้อมูลออกถาวรและไม่สามารถย้อนกลับได้
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowBulkDeleteConfirm(false)}>
                ยกเลิก
              </button>
              <button className="btn btn-danger" onClick={handleBulkDeleteConfirm}>
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
