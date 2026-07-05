/**
 * ==============================================
 * Categories.jsx — หน้าจัดการประเภท (เมนูสินค้า / วัตถุดิบ)
 * ==============================================
 * ฟีเจอร์หลัก:
 * - แท็บ 1: จัดการประเภทเมนู (สำหรับจัดกลุ่มเครื่องดื่ม/เบเกอรี่)
 * - แท็บ 2: จัดการประเภทวัตถุดิบ (สำหรับจัดกลุ่มคลังวัตถุดิบหลัก/นม/เสริม)
 * - แสดงรายการ จัดการ CRUD (เพิ่ม/แก้ไข/ลบ) ด้วย UI สวยงามเป็นระบบเดียวกัน
 */

import { useState, useMemo } from 'react';
import { Tags, Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import './Categories.css';

export default function Categories() {
  // ---------- ดึงข้อมูลและฟังก์ชันทั้งหมดจาก Context ----------
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    ingredientCategories,
    addIngredientCategory,
    updateIngredientCategory,
    deleteIngredientCategory,
  } = useAppContext();

  // ---------- State: แท็บที่เลือกใช้งาน ('product' หรือ 'ingredient') ----------
  const [activeTab, setActiveTab] = useState('product');

  // ---------- State: คำค้นหา ----------
  const [searchTerm, setSearchTerm] = useState('');

  // ---------- State: การแสดง Modal กรอกฟอร์ม ----------
  const [showModal, setShowModal] = useState(false);

  // ---------- State: โหมดแก้ไข (null = เพิ่มใหม่, object = รายการที่กำลังแก้ไข) ----------
  const [editingCategory, setEditingCategory] = useState(null);

  // ---------- State: ข้อมูลฟอร์ม ----------
  const [formData, setFormData] = useState({ name: '', description: '' });

  // ---------- State: ID ที่กำลังจะลบ (ยืนยันก่อนลบ) ----------
  const [deletingId, setDeletingId] = useState(null);

  // ---------- อนุมานฟังก์ชันและข้อความตามแท็บปัจจุบัน ----------
  const isProductTab = activeTab === 'product';
  const currentList = isProductTab ? categories : ingredientCategories;
  const currentAddAction = isProductTab ? addCategory : addIngredientCategory;
  const currentUpdateAction = isProductTab ? updateCategory : updateIngredientCategory;
  const currentDeleteAction = isProductTab ? deleteCategory : deleteIngredientCategory;

  const titleText = isProductTab ? 'จัดการประเภทสินค้า' : 'จัดการประเภทวัตถุดิบ';
  const subtitleText = isProductTab
    ? 'เพิ่ม แก้ไข หรือลบประเภทเมนูสินค้าสำหรับจัดกลุ่มสูตรเครื่องดื่มและอาหาร'
    : 'เพิ่ม แก้ไข หรือลบประเภทวัตถุดิบเดี่ยวสำหรับจัดกลุ่มคลังวัตถุดิบ';

  const searchPlaceholder = isProductTab ? 'ค้นหาประเภทสินค้า...' : 'ค้นหาประเภทวัตถุดิบ...';
  const addBtnText = isProductTab ? 'เพิ่มประเภทเมนู' : 'เพิ่มประเภทวัตถุดิบ';
  const modalAddTitle = isProductTab ? '➕ เพิ่มประเภทสินค้า/เมนู' : '➕ เพิ่มประเภทวัตถุดิบใหม่';
  const modalEditTitle = isProductTab ? '✏️ แก้ไขประเภทสินค้า/เมนู' : '✏️ แก้ไขประเภทวัตถุดิบ';
  const inputPlaceholder = isProductTab ? 'เช่น เครื่องดื่มร้อน, ชานม, เบเกอรี่' : 'เช่น วัตถุดิบหลัก, นมสด, ท็อปปิ้ง';

  // ---------- กรองรายการตามคำค้นหา ----------
  const filteredList = useMemo(() => {
    if (!searchTerm.trim()) return currentList;

    const term = searchTerm.toLowerCase();
    return currentList.filter(
      (cat) =>
        cat.name.toLowerCase().includes(term) ||
        (cat.description && cat.description.toLowerCase().includes(term))
    );
  }, [currentList, searchTerm]);

  // ==============================================
  // ฟังก์ชันจัดการ Modal
  // ==============================================

  /** เปิด Modal สำหรับเพิ่มประเภทใหม่ */
  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setShowModal(true);
  };

  /** เปิด Modal สำหรับแก้ไขประเภท */
  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, description: category.description || '' });
    setShowModal(true);
  };

  /** ปิด Modal และล้างข้อมูลฟอร์ม */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
  };

  // ==============================================
  // ฟังก์ชันบันทึกข้อมูล (เพิ่มใหม่ หรือ แก้ไข)
  // ==============================================
  const handleSubmit = (e) => {
    e.preventDefault();

    // ตรวจสอบว่ากรอกชื่อแล้ว
    if (!formData.name.trim()) return;

    if (editingCategory) {
      // โหมดแก้ไข: อัปเดตข้อมูลเดิม
      currentUpdateAction(editingCategory.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
      });
    } else {
      // โหมดเพิ่มใหม่: สร้างประเภทใหม่
      currentAddAction({
        name: formData.name.trim(),
        description: formData.description.trim(),
      });
    }

    handleCloseModal();
  };

  // ==============================================
  // ฟังก์ชันลบประเภท
  // ==============================================

  /** แสดงการยืนยันก่อนลบ */
  const handleConfirmDelete = (id) => {
    setDeletingId(id);
  };

  /** ยืนยันลบจริง */
  const handleDelete = () => {
    if (deletingId) {
      currentDeleteAction(deletingId);
      setDeletingId(null);
    }
  };

  /** ยกเลิกการลบ */
  const handleCancelDelete = () => {
    setDeletingId(null);
  };

  return (
    <div className="categories animate-in">
      {/* ---------- หัวข้อหน้า ---------- */}
      <div className="page-header">
        <h1>
          <Tags size={28} className="header-icon" />
          {titleText}
        </h1>
        <p>{subtitleText}</p>
      </div>

      {/* ---------- แท็บสลับหัวข้อ (Tabs) ---------- */}
      <div className="tabs" style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #e5e7eb', paddingBottom: '2px' }}>
        <button
          className="btn"
          style={{
            background: isProductTab ? 'var(--color-primary)' : 'transparent',
            color: isProductTab ? '#fff' : 'var(--text-secondary)',
            fontWeight: '600',
            border: isProductTab ? 'none' : '1px solid #d1d5db',
            borderRadius: 'var(--border-radius-sm)',
            padding: '8px 16px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onClick={() => {
            setActiveTab('product');
            setSearchTerm('');
          }}
        >
          📂 ประเภทเมนูสินค้า
        </button>
        <button
          className="btn"
          style={{
            background: !isProductTab ? 'var(--color-primary)' : 'transparent',
            color: !isProductTab ? '#fff' : 'var(--text-secondary)',
            fontWeight: '600',
            border: !isProductTab ? 'none' : '1px solid #d1d5db',
            borderRadius: 'var(--border-radius-sm)',
            padding: '8px 16px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onClick={() => {
            setActiveTab('ingredient');
            setSearchTerm('');
          }}
        >
          🥕 ประเภทวัตถุดิบ
        </button>
      </div>

      {/* ---------- แถบเครื่องมือ: ค้นหา + ปุ่มเพิ่ม ---------- */}
      <div className="toolbar">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          {addBtnText}
        </button>
      </div>

      {/* ---------- ตารางแสดงรายการประเภท ---------- */}
      {filteredList.length > 0 ? (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ลำดับ</th>
                  <th>ชื่อประเภท</th>
                  <th>คำอธิบาย</th>
                  <th className="text-center" style={{ width: '120px' }}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((cat, index) => (
                  <tr key={cat.id}>
                    {/* ลำดับ */}
                    <td className="text-secondary">{index + 1}</td>

                    {/* ชื่อประเภท */}
                    <td>
                      <span className="category-name text-bold">{cat.name}</span>
                    </td>

                    {/* คำอธิบาย */}
                    <td className="text-secondary">
                      {cat.description || '-'}
                    </td>

                    {/* ปุ่มจัดการ: แก้ไข + ลบ */}
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon"
                          title="แก้ไข"
                          onClick={() => handleOpenEdit(cat)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="btn-icon danger"
                          title="ลบ"
                          onClick={() => handleConfirmDelete(cat.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ---------- กรณีไม่มีข้อมูล ---------- */
        <div className="card">
          <div className="empty-state">
            <Tags size={48} />
            <h3>
              {searchTerm ? 'ไม่พบผลลัพธ์' : isProductTab ? 'ยังไม่มีประเภทเมนู' : 'ยังไม่มีประเภทวัตถุดิบ'}
            </h3>
            <p>
              {searchTerm
                ? 'ลองค้นหาด้วยคำอื่น'
                : isProductTab ? 'เริ่มต้นด้วยการเพิ่มประเภทสินค้าใหม่' : 'เริ่มต้นด้วยการเพิ่มประเภทวัตถุดิบใหม่'}
            </p>
          </div>
        </div>
      )}

      {/* ==============================================
          Modal: เพิ่ม/แก้ไขประเภท (เมนูสินค้า / วัตถุดิบ)
          ============================================== */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/* หัว Modal */}
            <div className="modal-header">
              <h2>{editingCategory ? modalEditTitle : modalAddTitle}</h2>
              <button className="btn-icon" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>

            {/* ฟอร์มกรอกข้อมูล */}
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* ชื่อประเภท */}
                <div className="form-group">
                  <label htmlFor="categoryName">ชื่อประเภท *</label>
                  <input
                    id="categoryName"
                    type="text"
                    className="form-control"
                    placeholder={inputPlaceholder}
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    autoFocus
                    required
                  />
                </div>

                {/* คำอธิบาย */}
                <div className="form-group">
                  <label htmlFor="categoryDesc">คำอธิบาย</label>
                  <textarea
                    id="categoryDesc"
                    className="form-control"
                    placeholder="อธิบายเพิ่มเติมเกี่ยวกับประเภทนี้ (ไม่บังคับ)"
                    rows="3"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* ปุ่มท้าย Modal */}
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCloseModal}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCategory ? 'บันทึกการแก้ไข' : 'เพิ่มประเภท'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================
          Modal: ยืนยันการลบ
          ============================================== */}
      {deletingId && (
        <div className="modal-overlay" onClick={handleCancelDelete}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/* หัว Modal */}
            <div className="modal-header">
              <h2>ยืนยันการลบ</h2>
              <button className="btn-icon" onClick={handleCancelDelete}>
                <X size={20} />
              </button>
            </div>

            {/* ข้อความยืนยัน */}
            <div className="modal-body">
              <div className="delete-confirm-content">
                <div className="delete-icon-wrapper">
                  <Trash2 size={32} />
                </div>
                <p>
                  คุณต้องการลบประเภท
                  <strong>
                    {' '}
                    "{currentList.find((c) => c.id === deletingId)?.name}"
                  </strong>{' '}
                  ใช่หรือไม่?
                </p>
                <p className="text-secondary">
                  การดำเนินการนี้ไม่สามารถย้อนกลับได้
                </p>
              </div>
            </div>

            {/* ปุ่มยืนยัน/ยกเลิก */}
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={handleCancelDelete}
              >
                ยกเลิก
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                <Trash2 size={16} />
                ลบประเภทนี้
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
