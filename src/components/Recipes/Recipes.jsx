/**
 * ==============================================
 * Recipes.jsx — หน้าจัดการสูตรสินค้า
 * ==============================================
 * แสดงรายการสูตรสินค้า, ค้นหา, กรองตามประเภท,
 * เพิ่ม/แก้ไข/ลบสูตร พร้อม Modal ขนาดใหญ่
 * สำหรับจัดการวัตถุดิบในแต่ละสูตร
 */

import { useState, useMemo, useEffect, Fragment } from 'react';
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import './Recipes.css';

// ---------- ฟังก์ชันจัดรูปแบบตัวเลขเป็นเงินบาท ----------
function formatCurrency(value) {
  return Number(value || 0).toFixed(2);
}

// ---------- โครงสร้างแถววัตถุดิบเริ่มต้น (ว่างเปล่า) ----------
function createEmptyRow() {
  return {
    ingredientId: '',
    name: '',
    qty: '',
    unit: '',
    costPerUnit: 0,
    totalCost: 0,
  };
}

export default function Recipes() {
  // ========== ดึงข้อมูลจาก Context ==========
  const {
    categories,
    recipes,
    getAllIngredients,
    getCategoryName,
    addRecipe,
    updateRecipe,
    deleteRecipe,
  } = useAppContext();

  // ========== State ต่าง ๆ ==========
  // --- ค้นหาและกรอง ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // --- Modal เพิ่ม/แก้ไข ---
  const [showModal, setShowModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formIngredients, setFormIngredients] = useState([createEmptyRow()]);

  // --- Modal ยืนยันลบ ---
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingRecipe, setDeletingRecipe] = useState(null); // { id, name, isBulk, ids }

  // --- แถวที่ขยายแสดงรายละเอียด ---
  const [expandedId, setExpandedId] = useState(null);

  // --- ระบบแบ่งหน้า (Pagination) ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // --- การเลือกหลายรายการ (Bulk Selection) ---
  const [selectedRecipeIds, setSelectedRecipeIds] = useState([]);

  // รีเซ็ตหน้าและรีเซ็ตการเลือกรายการเมื่อพิมพ์ค้นหา หรือกรองหมวดหมู่
  useEffect(() => {
    setCurrentPage(1);
    setSelectedRecipeIds([]);
  }, [searchTerm, filterCategory]);

  // รีเซ็ตการเลือกรายการเมื่อเปลี่ยนหน้าแบ่งหน้า
  useEffect(() => {
    setSelectedRecipeIds([]);
  }, [currentPage]);

  // ========== รายการวัตถุดิบทั้งหมด (เดี่ยว + ผสม) ==========
  const allIngredients = useMemo(() => getAllIngredients(), [getAllIngredients]);

  // ========== กรองและค้นหาสูตร ==========
  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      // กรองตามคำค้นหา
      const matchesSearch = recipe.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      // กรองตามประเภท
      const matchesCategory = filterCategory
        ? recipe.categoryId === filterCategory
        : true;
      return matchesSearch && matchesCategory;
    });
  }, [recipes, searchTerm, filterCategory]);

  // ========== คำนวณสูตรอาหารสไลด์แบ่งหน้า ==========
  const paginatedRecipes = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRecipes.slice(start, start + itemsPerPage);
  }, [filteredRecipes, currentPage]);

  const totalPages = Math.ceil(filteredRecipes.length / itemsPerPage);

  // ---------- ฟังก์ชันแสดงปุ่มแบ่งหน้า ----------
  const renderPagination = () => {
    if (totalPages <= 1) return null;
    
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    
    return (
      <div className="pagination no-print">
        <button
          className="pagination-btn"
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ย้อนกลับ
        </button>
        {pages.map(p => (
          <button
            key={p}
            className={`pagination-btn ${currentPage === p ? 'active' : ''}`}
            onClick={() => setCurrentPage(p)}
          >
            {p}
          </button>
        ))}
        <button
          className="pagination-btn"
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          ถัดไป
        </button>
      </div>
    );
  };

  // ========== คำนวณต้นทุนรวมของวัตถุดิบใน Modal ==========
  const formTotalCost = useMemo(() => {
    return formIngredients.reduce(
      (sum, row) => sum + (Number(row.totalCost) || 0),
      0
    );
  }, [formIngredients]);

  // ========== ฟังก์ชัน: เปิด Modal เพิ่มสูตรใหม่ ==========
  const handleAdd = () => {
    setEditingRecipe(null);
    setFormName('');
    setFormCategory(categories.length > 0 ? categories[0].id : '');
    setFormIngredients([createEmptyRow()]);
    setShowModal(true);
  };

  // ========== ฟังก์ชัน: เปิด Modal แก้ไขสูตร ==========
  const handleEdit = (recipe, e) => {
    // ป้องกันไม่ให้ click ไปที่แถว (expand)
    e.stopPropagation();
    setEditingRecipe(recipe);
    setFormName(recipe.name);
    setFormCategory(recipe.categoryId);
    // แปลงข้อมูลวัตถุดิบเดิมเป็นรูปแบบของ form
    setFormIngredients(
      recipe.ingredients.map((ing) => ({
        ingredientId: ing.ingredientId,
        name: ing.name,
        qty: ing.qty,
        unit: ing.unit,
        costPerUnit: ing.costPerUnit,
        totalCost: ing.totalCost,
      }))
    );
    setShowModal(true);
  };

  // ========== ฟังก์ชัน: ปิด Modal ==========
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRecipe(null);
  };

  // ========== ฟังก์ชัน: เปิดกล่องยืนยันลบ ==========
  const handleDeleteClick = (recipe, e) => {
    e.stopPropagation();
    setDeletingRecipe({ ...recipe, isBulk: false });
    setShowDeleteConfirm(true);
  };

  // ========== ฟังก์ชัน: ยืนยันลบจริง ==========
  const handleConfirmDelete = () => {
    if (deletingRecipe) {
      if (deletingRecipe.isBulk) {
        deletingRecipe.ids.forEach(id => deleteRecipe(id));
        setSelectedRecipeIds([]);
      } else {
        deleteRecipe(deletingRecipe.id);
      }
    }
    setShowDeleteConfirm(false);
    setDeletingRecipe(null);
  };

  // ---------- ฟังก์ชันการเลือกหลายรายการ (Bulk Actions) ----------
  const handleSelectRecipe = (id, e) => {
    e.stopPropagation(); // เพื่อไม่ให้แถวตารางพับขยาย (accordion toggle)
    setSelectedRecipeIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllRecipes = () => {
    const currentPageIds = paginatedRecipes.map(rec => rec.id);
    const allChecked = currentPageIds.every(id => selectedRecipeIds.includes(id));
    if (allChecked) {
      setSelectedRecipeIds(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      setSelectedRecipeIds(prev => [...new Set([...prev, ...currentPageIds])]);
    }
  };

  const handleBulkDeleteClick = () => {
    if (selectedRecipeIds.length === 0) return;
    setDeletingRecipe({
      ids: selectedRecipeIds,
      name: `สูตรสินค้า ${selectedRecipeIds.length} รายการ`,
      isBulk: true
    });
    setShowDeleteConfirm(true);
  };

  // ========== ฟังก์ชัน: เลือกวัตถุดิบในแถว ==========
  const handleIngredientSelect = (index, ingredientId) => {
    const updated = [...formIngredients];
    if (!ingredientId) {
      // ถ้าไม่ได้เลือก ให้รีเซ็ตแถว
      updated[index] = createEmptyRow();
    } else {
      // ค้นหาวัตถุดิบจากรายการทั้งหมด
      const found = allIngredients.find((ing) => ing.id === ingredientId);
      if (found) {
        updated[index] = {
          ingredientId: found.id,
          name: found.name,
          qty: updated[index].qty || '',
          unit: found.unit,
          costPerUnit: found.pricePerUnit,
          totalCost: (Number(updated[index].qty) || 0) * found.pricePerUnit,
        };
      }
    }
    setFormIngredients(updated);
  };

  // ========== ฟังก์ชัน: เปลี่ยนปริมาณวัตถุดิบ ==========
  const handleQtyChange = (index, qty) => {
    const updated = [...formIngredients];
    const numQty = Number(qty) || 0;
    updated[index] = {
      ...updated[index],
      qty: qty,
      totalCost: numQty * (updated[index].costPerUnit || 0),
    };
    setFormIngredients(updated);
  };

  // ========== ฟังก์ชัน: เพิ่มแถววัตถุดิบ ==========
  const handleAddRow = () => {
    setFormIngredients([...formIngredients, createEmptyRow()]);
  };

  // ========== ฟังก์ชัน: ลบแถววัตถุดิบ ==========
  const handleRemoveRow = (index) => {
    if (formIngredients.length <= 1) return; // ต้องมีอย่างน้อย 1 แถว
    setFormIngredients(formIngredients.filter((_, i) => i !== index));
  };

  // ========== ฟังก์ชัน: บันทึกสูตร (เพิ่ม/แก้ไข) ==========
  const handleSave = () => {
    // ตรวจสอบข้อมูลก่อนบันทึก
    if (!formName.trim()) return;
    if (!formCategory) return;

    // กรองเอาเฉพาะแถวที่เลือกวัตถุดิบแล้ว
    const validIngredients = formIngredients
      .filter((row) => row.ingredientId && Number(row.qty) > 0)
      .map((row) => ({
        ingredientId: row.ingredientId,
        name: row.name,
        qty: Number(row.qty),
        unit: row.unit,
        costPerUnit: row.costPerUnit,
        totalCost: Number(row.qty) * row.costPerUnit,
      }));

    if (validIngredients.length === 0) return;

    const recipeData = {
      name: formName.trim(),
      categoryId: formCategory,
      ingredients: validIngredients,
    };

    if (editingRecipe) {
      // แก้ไขสูตรเดิม
      updateRecipe(editingRecipe.id, recipeData);
    } else {
      // เพิ่มสูตรใหม่
      addRecipe(recipeData);
    }

    handleCloseModal();
  };

  // ========== ฟังก์ชัน: สลับแสดง/ซ่อนรายละเอียดสูตร ==========
  const toggleExpand = (recipeId) => {
    setExpandedId(expandedId === recipeId ? null : recipeId);
  };

  // ==============================================
  // RENDER
  // ==============================================
  return (
    <div className="animate-in">
      {/* ---------- หัวข้อหน้า ---------- */}
      <div className="page-header">
        <h1>📖 สูตรสินค้า</h1>
        <p>จัดการสูตรส่วนผสมของสินค้าแต่ละรายการ</p>
      </div>

      {/* ---------- แถบเครื่องมือ: ค้นหา + กรอง + ปุ่มเพิ่ม ---------- */}
      <div className="toolbar">
        <div className="recipes-toolbar-left">
          {/* ช่องค้นหา */}
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="form-control"
              placeholder="ค้นหาสูตรสินค้า..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* ตัวกรองประเภท */}
          <select
            className="form-control recipes-filter-select"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">ทุกประเภท</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* ปุ่มเพิ่มสูตรใหม่ */}
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={18} />
          เพิ่มสูตรใหม่
        </button>
      </div>

      {/* ---------- แถบคำสั่งกลุ่ม (Bulk Actions Bar) ---------- */}
      {selectedRecipeIds.length > 0 && (
        <div className="bulk-actions-bar animate-in">
          <span>
            เลือกสูตรสินค้าอยู่: {selectedRecipeIds.length} รายการ
          </span>
          <button
            className="btn btn-sm btn-danger"
            onClick={handleBulkDeleteClick}
          >
            <Trash2 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            ลบสูตรที่เลือก
          </button>
        </div>
      )}

      {/* ---------- ตารางแสดงรายการสูตร ---------- */}
      <div className="card">
        {filteredRecipes.length > 0 ? (
          <div className="table-container">
            <table className="recipes-table">
              <thead>
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={paginatedRecipes.length > 0 && paginatedRecipes.every(rec => selectedRecipeIds.includes(rec.id))}
                      onChange={handleSelectAllRecipes}
                    />
                  </th>
                  <th>ชื่อสูตร</th>
                  <th>ประเภท</th>
                  <th style={{ textAlign: 'center' }}>จำนวนวัตถุดิบ</th>
                  <th style={{ textAlign: 'right' }}>ต้นทุนวัตถุดิบรวม</th>
                  <th style={{ textAlign: 'center', width: '100px' }}>
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedRecipes.map((recipe) => (
                  <Fragment key={recipe.id}>
                    {/* --- แถวหลัก --- */}
                    <tr
                      className={`recipe-row ${expandedId === recipe.id ? 'expanded' : ''} ${selectedRecipeIds.includes(recipe.id) ? 'row-selected' : ''}`}
                      onClick={() => toggleExpand(recipe.id)}
                    >
                      {/* กล่องเลือกตัวคัดกรองกลุ่ม */}
                      <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedRecipeIds.includes(recipe.id)}
                          onChange={(e) => handleSelectRecipe(recipe.id, e)}
                        />
                      </td>

                      {/* ชื่อสูตร + ลูกศรขยาย */}
                      <td>
                        <div className="recipe-name-cell">
                          <span
                            className={`chevron-icon ${expandedId === recipe.id ? 'open' : ''}`}
                          >
                            <ChevronDown size={16} />
                          </span>
                          <BookOpen size={16} style={{ color: 'var(--color-blue)', flexShrink: 0 }} />
                          <strong>{recipe.name}</strong>
                        </div>
                      </td>

                      {/* ประเภท */}
                      <td>
                        <span className="badge badge-blue">
                          {getCategoryName(recipe.categoryId)}
                        </span>
                      </td>

                      {/* จำนวนวัตถุดิบ */}
                      <td style={{ textAlign: 'center' }}>
                        {recipe.ingredients.length} รายการ
                      </td>

                      {/* ต้นทุนรวม */}
                      <td style={{ textAlign: 'right' }}>
                        <span className="cost-cell total">
                          ฿{formatCurrency(recipe.totalIngredientCost)}
                        </span>
                      </td>

                      {/* ปุ่มแก้ไข/ลบ */}
                      <td onClick={e => e.stopPropagation()}>
                        <div className="action-cell" style={{ justifyContent: 'center' }}>
                          <button
                            className="btn-icon"
                            title="แก้ไข"
                            onClick={(e) => handleEdit(recipe, e)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="btn-icon danger"
                            title="ลบ"
                            onClick={(e) => handleDeleteClick(recipe, e)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* --- แถวขยาย: แสดงรายละเอียดวัตถุดิบ --- */}
                    {expandedId === recipe.id && (
                      <tr key={`${recipe.id}-detail`} className="recipe-detail-row">
                        <td colSpan={6}>
                          <div className="recipe-detail-content">
                            <h4>รายละเอียดวัตถุดิบ</h4>
                            <table className="recipe-detail-table">
                              <thead>
                                <tr>
                                  <th>วัตถุดิบ</th>
                                  <th style={{ textAlign: 'right' }}>ปริมาณ</th>
                                  <th>หน่วย</th>
                                  <th style={{ textAlign: 'right' }}>ราคา/หน่วย</th>
                                  <th style={{ textAlign: 'right' }}>ต้นทุน</th>
                                </tr>
                              </thead>
                              <tbody>
                                {recipe.ingredients.map((ing, idx) => (
                                  <tr key={idx}>
                                    <td>{ing.name}</td>
                                    <td style={{ textAlign: 'right' }}>{ing.qty}</td>
                                    <td>{ing.unit}</td>
                                    <td style={{ textAlign: 'right' }}>
                                      ฿{formatCurrency(ing.costPerUnit)}
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                      ฿{formatCurrency(ing.totalCost)}
                                    </td>
                                  </tr>
                                ))}
                                {/* แถวรวม */}
                                <tr className="recipe-detail-total">
                                  <td colSpan={4} style={{ textAlign: 'right' }}>
                                    ต้นทุนวัตถุดิบรวม
                                  </td>
                                  <td
                                    style={{
                                      textAlign: 'right',
                                      color: 'var(--color-green)',
                                    }}
                                  >
                                    ฿{formatCurrency(recipe.totalIngredientCost)}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
            {renderPagination()}
          </div>
        ) : (
          /* --- สถานะว่าง --- */
          <div className="empty-state">
            <BookOpen size={48} />
            <h3>ยังไม่มีสูตรสินค้า</h3>
            <p>เริ่มเพิ่มสูตรสินค้าเพื่อคำนวณต้นทุน</p>
          </div>
        )}
      </div>

      {/* ========== Modal: เพิ่ม/แก้ไขสูตร ========== */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div
            className="modal recipe-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* --- ส่วนหัว Modal --- */}
            <div className="modal-header">
              <h2>{editingRecipe ? '✏️ แก้ไขสูตรสินค้า' : '➕ เพิ่มสูตรใหม่'}</h2>
              <button className="btn-icon" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>

            {/* --- ส่วนเนื้อหา Modal --- */}
            <div className="modal-body">
              {/* ชื่อสูตร */}
              <div className="form-row">
                <div className="form-group">
                  <label>ชื่อสูตร</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="เช่น ลาเต้เย็น, มัทฉะลาเต้..."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </div>

                {/* ประเภท */}
                <div className="form-group">
                  <label>ประเภท</label>
                  <select
                    className="form-control"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    <option value="">-- เลือกประเภท --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ---------- ส่วนวัตถุดิบ ---------- */}
              <div className="ingredients-section-header">
                <h3>🧂 วัตถุดิบที่ใช้</h3>
              </div>

              {/* หัวตารางวัตถุดิบ */}
              <div className="ingredient-rows-header">
                <span>วัตถุดิบ</span>
                <span>ปริมาณ</span>
                <span>หน่วย</span>
                <span>ราคา/หน่วย</span>
                <span>ต้นทุน</span>
                <span></span>
              </div>

              {/* แถววัตถุดิบแต่ละรายการ */}
              {formIngredients.map((row, index) => (
                <div className="ingredient-row" key={index}>
                  {/* เลือกวัตถุดิบ */}
                  <select
                    className="form-control"
                    value={row.ingredientId}
                    onChange={(e) =>
                      handleIngredientSelect(index, e.target.value)
                    }
                  >
                    <option value="">-- เลือกวัตถุดิบ --</option>
                    {allIngredients.map((ing) => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name} {ing.type === 'mixed' ? '(ผสม)' : '(เดี่ยว)'}
                      </option>
                    ))}
                  </select>

                  {/* ปริมาณ */}
                  <input
                    type="number"
                    className="form-control"
                    placeholder="0"
                    min="0"
                    step="any"
                    value={row.qty}
                    onChange={(e) => handleQtyChange(index, e.target.value)}
                  />

                  {/* หน่วย (อ่านอย่างเดียว) */}
                  <div className="read-only-field">{row.unit || '-'}</div>

                  {/* ราคาต่อหน่วย (อ่านอย่างเดียว) */}
                  <div className="read-only-field">
                    {row.costPerUnit ? `฿${formatCurrency(row.costPerUnit)}` : '-'}
                  </div>

                  {/* ต้นทุนรวม (คำนวณอัตโนมัติ) */}
                  <div className="read-only-field" style={{ fontWeight: 600 }}>
                    {row.totalCost ? `฿${formatCurrency(row.totalCost)}` : '-'}
                  </div>

                  {/* ปุ่มลบแถว */}
                  <button
                    className="btn-remove"
                    title="ลบวัตถุดิบนี้"
                    onClick={() => handleRemoveRow(index)}
                    disabled={formIngredients.length <= 1}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}

              {/* ปุ่มเพิ่มวัตถุดิบ */}
              <button className="btn-add-ingredient" onClick={handleAddRow}>
                <Plus size={16} />
                เพิ่มวัตถุดิบ
              </button>

              {/* แถบรวมต้นทุน */}
              <div className="ingredient-total-bar">
                <span className="total-label">💰 ต้นทุนวัตถุดิบรวมทั้งหมด</span>
                <span className="total-value">
                  ฿{formatCurrency(formTotalCost)}
                </span>
              </div>
            </div>

            {/* --- ส่วนท้าย Modal: ปุ่มบันทึก/ยกเลิก --- */}
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseModal}>
                ยกเลิก
              </button>
              <button className="btn btn-success" onClick={handleSave}>
                {editingRecipe ? 'บันทึกการแก้ไข' : 'เพิ่มสูตร'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== Modal: ยืนยันลบ ========== */}
      {showDeleteConfirm && deletingRecipe && (
        <div
          className="modal-overlay"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/* ส่วนหัว */}
            <div className="modal-header">
              <h2>⚠️ ยืนยันการลบ</h2>
              <button
                className="btn-icon"
                onClick={() => setShowDeleteConfirm(false)}
              >
                <X size={20} />
              </button>
            </div>

            {/* ส่วนเนื้อหา */}
            <div className="modal-body">
              <div className="confirm-delete-content">
                <p>
                  คุณต้องการลบสูตร{' '}
                  <span className="recipe-name-highlight">
                    &ldquo;{deletingRecipe.name}&rdquo;
                  </span>{' '}
                  หรือไม่?
                </p>
                <p>การดำเนินการนี้ไม่สามารถย้อนกลับได้</p>
              </div>
            </div>

            {/* ส่วนท้าย */}
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
              >
                ยกเลิก
              </button>
              <button className="btn btn-danger" onClick={handleConfirmDelete}>
                <Trash2 size={16} />
                ลบสูตร
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
