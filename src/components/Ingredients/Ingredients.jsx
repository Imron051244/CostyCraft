/**
 * ==============================================
 * Ingredients.jsx — หน้าจัดการวัตถุดิบ
 * ==============================================
 * รองรับ 2 แท็บ:
 *  1. วัตถุดิบเดี่ยว (Simple) — เพิ่ม/แก้ไข/ลบ/ค้นหา
 *  2. วัตถุดิบผสม (Mixed) — ผสมวัตถุดิบเดี่ยวเข้าด้วยกัน
 *     พร้อมคำนวณต้นทุนรวมและราคาต่อหน่วยแบบ real-time
 */

import { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Beaker,
  FlaskConical,
} from 'lucide-react';
import './Ingredients.css';

// ---------- ตัวเลือกหน่วยวัดที่ใช้ในระบบ ----------
const UNIT_OPTIONS = ['กรัม', 'มิลลิลิตร', 'ชิ้น', 'ออนซ์', 'กิโลกรัม', 'ลิตร'];

// ---------- ไอคอนสำหรับประเภทวัตถุดิบ ----------
function getCategoryIcon(categoryId) {
  if (categoryId === 'ingcat-main' || categoryId === 'main') return '☕';
  if (categoryId === 'ingcat-milk' || categoryId === 'milk') return '🥛';
  if (categoryId === 'ingcat-supplement' || categoryId === 'supplement') return '✨';
  return '📦';
}

// ---------- ฟอร์มเริ่มต้นสำหรับวัตถุดิบเดี่ยว ----------
const INITIAL_SIMPLE_FORM = {
  name: '',
  purchasePrice: '',
  purchaseQty: '',
  unit: 'กรัม',
  categoryId: 'ingcat-main',
};

// ---------- ฟอร์มเริ่มต้นสำหรับวัตถุดิบผสม ----------
const INITIAL_MIXED_FORM = {
  name: '',
  unit: 'กรัม',
  yieldQty: '',
  components: [],
};

/**
 * ฟังก์ชันจัดรูปแบบตัวเลขเป็นสกุลเงินบาท
 * @param {number} num - ตัวเลขที่ต้องการจัดรูปแบบ
 * @returns {string} ตัวเลขที่จัดรูปแบบแล้ว (เช่น "฿12.50")
 */
function formatCurrency(num) {
  if (num == null || isNaN(num)) return '฿0.00';
  return `฿${Number(num).toFixed(2)}`;
}

/**
 * ฟังก์ชันจัดรูปแบบตัวเลขทั่วไป (ทศนิยม 2 ตำแหน่ง)
 */
function formatNumber(num) {
  if (num == null || isNaN(num)) return '0';
  const n = Number(num);
  return n % 1 === 0 ? n.toString() : n.toFixed(2);
}

// ==============================================
// Component หลัก: Ingredients
// ==============================================
export default function Ingredients() {
  // ---------- ดึงข้อมูลและฟังก์ชันจาก Context ----------
  const {
    ingredients,
    mixedIngredients,
    recipes, // ดึงข้อมูลสูตรเพื่อตรวจสอบก่อนลบ
    addIngredient,
    updateIngredient,
    deleteIngredient,
    addMixedIngredient,
    updateMixedIngredient,
    deleteMixedIngredient,
    ingredientCategories,
    getIngredientCategoryName,
  } = useAppContext();

  // ---------- State สำหรับแท็บปัจจุบัน ----------
  const [activeTab, setActiveTab] = useState('simple');

  // ---------- State สำหรับการค้นหา ----------
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubtype, setFilterSubtype] = useState(''); // ตัวกรองประเภท วัตถุดิบหลัก/นม/เสริม

  // ---------- State สำหรับ Modal วัตถุดิบเดี่ยว ----------
  const [showSimpleModal, setShowSimpleModal] = useState(false);
  const [simpleForm, setSimpleForm] = useState(INITIAL_SIMPLE_FORM);
  const [editingSimpleId, setEditingSimpleId] = useState(null);

  // ---------- State สำหรับ Modal วัตถุดิบผสม ----------
  const [showMixedModal, setShowMixedModal] = useState(false);
  const [mixedForm, setMixedForm] = useState(INITIAL_MIXED_FORM);
  const [editingMixedId, setEditingMixedId] = useState(null);

  // ---------- State สำหรับ Modal ยืนยันการลบ ----------
  const [deletingItem, setDeletingItem] = useState(null); // { id, name, type: 'simple'|'mixed'|'simple-bulk'|'mixed-bulk' }

  // ---------- State สำหรับระบบแบ่งหน้า (Pagination) ----------
  const [simplePage, setSimplePage] = useState(1);
  const [mixedPage, setMixedPage] = useState(1);
  const itemsPerPage = 7;

  // ---------- State สำหรับการเลือกหลายรายการ (Bulk Selection) ----------
  const [selectedSimpleIds, setSelectedSimpleIds] = useState([]);
  const [selectedMixedIds, setSelectedMixedIds] = useState([]);

  // รีเซ็ตหน้าและรีเซ็ตการเลือกรายการเมื่อพิมพ์ค้นหา หรือเปลี่ยนแท็บ
  useEffect(() => {
    setSimplePage(1);
    setMixedPage(1);
    setFilterSubtype(''); // รีเซ็ตตัวกรองประเภทย่อย
    setSelectedSimpleIds([]);
    setSelectedMixedIds([]);
  }, [searchTerm, activeTab]);

  // รีเซ็ตการเลือกรายการเมื่อเปลี่ยนหน้าแบ่งหน้า
  useEffect(() => {
    setSelectedSimpleIds([]);
  }, [simplePage]);

  useEffect(() => {
    setSelectedMixedIds([]);
  }, [mixedPage]);

  // ==============================================
  // กรองข้อมูลตามคำค้นหา (Filtered Data)
  // ==============================================
  const filteredIngredients = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchesSearch = !searchTerm || ing.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // ระบบค้นหาแบบรองรับประเภทเดิม (Backward compatibility mapping)
      const ingCatId = ing.categoryId || (
        ing.subtype === 'milk' ? 'ingcat-milk' :
        ing.subtype === 'supplement' ? 'ingcat-supplement' : 'ingcat-main'
      );

      const matchesSubtype = !filterSubtype || ingCatId === filterSubtype;
      return matchesSearch && matchesSubtype;
    });
  }, [ingredients, searchTerm, filterSubtype]);

  const filteredMixed = useMemo(() => {
    if (!searchTerm) return mixedIngredients;
    const term = searchTerm.toLowerCase();
    return mixedIngredients.filter((mix) => mix.name.toLowerCase().includes(term));
  }, [mixedIngredients, searchTerm]);

  // ---------- คำนวณแบ่งหน้าสำหรับ วัตถุดิบเดี่ยว และ วัตถุดิบผสม ----------
  const paginatedIngredients = useMemo(() => {
    const start = (simplePage - 1) * itemsPerPage;
    return filteredIngredients.slice(start, start + itemsPerPage);
  }, [filteredIngredients, simplePage]);

  const paginatedMixed = useMemo(() => {
    const start = (mixedPage - 1) * itemsPerPage;
    return filteredMixed.slice(start, start + itemsPerPage);
  }, [filteredMixed, mixedPage]);

  const totalSimplePages = Math.ceil(filteredIngredients.length / itemsPerPage);
  const totalMixedPages = Math.ceil(filteredMixed.length / itemsPerPage);

  // ==============================================
  // คำนวณราคาต่อหน่วยแบบ live ขณะกรอกฟอร์ม (Simple)
  // ==============================================
  const liveSimplePricePerUnit = useMemo(() => {
    const price = parseFloat(simpleForm.purchasePrice);
    const qty = parseFloat(simpleForm.purchaseQty);
    if (price > 0 && qty > 0) return price / qty;
    return 0;
  }, [simpleForm.purchasePrice, simpleForm.purchaseQty]);

  // ==============================================
  // คำนวณต้นทุนรวมและราคาต่อหน่วยแบบ live (Mixed)
  // ==============================================
  const liveMixedTotalCost = useMemo(() => {
    return mixedForm.components.reduce((sum, comp) => sum + (comp.cost || 0), 0);
  }, [mixedForm.components]);

  const liveMixedPricePerUnit = useMemo(() => {
    const yieldQty = parseFloat(mixedForm.yieldQty);
    if (yieldQty > 0 && liveMixedTotalCost > 0) return liveMixedTotalCost / yieldQty;
    return 0;
  }, [liveMixedTotalCost, mixedForm.yieldQty]);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับวัตถุดิบเดี่ยว
  // ==============================================

  /** เปิด Modal เพิ่มวัตถุดิบเดี่ยว */
  const handleOpenAddSimple = () => {
    setSimpleForm(INITIAL_SIMPLE_FORM);
    setEditingSimpleId(null);
    setShowSimpleModal(true);
  };

  /** เปิด Modal แก้ไขวัตถุดิบเดี่ยว */
  const handleOpenEditSimple = (ing) => {
    // ดึงประเภทสินค้าแบบรองรับรูปแบบเก่า
    const initialCategoryId = ing.categoryId || (
      ing.subtype === 'milk' ? 'ingcat-milk' :
      ing.subtype === 'supplement' ? 'ingcat-supplement' : 'ingcat-main'
    );
    setSimpleForm({
      name: ing.name,
      purchasePrice: ing.purchasePrice.toString(),
      purchaseQty: ing.purchaseQty.toString(),
      unit: ing.unit,
      categoryId: initialCategoryId,
    });
    setEditingSimpleId(ing.id);
    setShowSimpleModal(true);
  };

  /** บันทึกวัตถุดิบเดี่ยว (เพิ่มใหม่ หรืออัปเดต) */
  const handleSaveSimple = () => {
    const { name, purchasePrice, purchaseQty, unit, categoryId } = simpleForm;
    // ตรวจสอบข้อมูลจำเป็น
    if (!name.trim() || !purchasePrice || !purchaseQty) return;

    const data = {
      name: name.trim(),
      purchasePrice: parseFloat(purchasePrice),
      purchaseQty: parseFloat(purchaseQty),
      unit,
      categoryId: categoryId || 'ingcat-main',
    };

    if (editingSimpleId) {
      updateIngredient(editingSimpleId, data);
    } else {
      addIngredient(data);
    }
    setShowSimpleModal(false);
  };

  /** ลบวัตถุดิบเดี่ยว (เปิด Modal ยืนยัน) */
  const handleDeleteSimple = (id, name) => {
    setDeletingItem({ id, name, type: 'simple' });
  };

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับวัตถุดิบผสม
  // ==============================================

  /** เปิด Modal เพิ่มวัตถุดิบผสม */
  const handleOpenAddMixed = () => {
    setMixedForm(INITIAL_MIXED_FORM);
    setEditingMixedId(null);
    setShowMixedModal(true);
  };

  /** เปิด Modal แก้ไขวัตถุดิบผสม */
  const handleOpenEditMixed = (mix) => {
    setMixedForm({
      name: mix.name,
      unit: mix.unit,
      yieldQty: mix.yieldQty.toString(),
      components: mix.components.map((c) => ({ ...c })),
    });
    setEditingMixedId(mix.id);
    setShowMixedModal(true);
  };

  /** เพิ่มแถว component ใหม่ในวัตถุดิบผสม */
  const handleAddComponentRow = () => {
    setMixedForm((prev) => ({
      ...prev,
      components: [
        ...prev.components,
        { ingredientId: '', name: '', qty: '', unit: '', cost: 0 },
      ],
    }));
  };

  /** ลบแถว component ออกจากวัตถุดิบผสม */
  const handleRemoveComponentRow = (index) => {
    setMixedForm((prev) => ({
      ...prev,
      components: prev.components.filter((_, i) => i !== index),
    }));
  };

  /**
   * อัปเดตข้อมูล component แถวที่ระบุ
   * - เมื่อเลือกวัตถุดิบ จะดึง unit และ pricePerUnit มาใช้
   * - เมื่อกรอก qty จะคำนวณ cost อัตโนมัติ
   */
  const handleComponentChange = (index, field, value) => {
    setMixedForm((prev) => {
      const updated = [...prev.components];
      const row = { ...updated[index] };

      if (field === 'ingredientId') {
        // เมื่อเลือกวัตถุดิบ → ดึงข้อมูลจาก ingredients
        const selected = ingredients.find((ing) => ing.id === value);
        if (selected) {
          row.ingredientId = value;
          row.name = selected.name;
          row.unit = selected.unit;
          row.pricePerUnit = selected.pricePerUnit;
          // คำนวณ cost ใหม่ถ้ามี qty อยู่แล้ว
          const qty = parseFloat(row.qty);
          row.cost = qty > 0 ? qty * selected.pricePerUnit : 0;
        } else {
          row.ingredientId = '';
          row.name = '';
          row.unit = '';
          row.pricePerUnit = 0;
          row.cost = 0;
        }
      } else if (field === 'qty') {
        row.qty = value;
        const qty = parseFloat(value);
        row.cost = qty > 0 && row.pricePerUnit > 0 ? qty * row.pricePerUnit : 0;
      }

      updated[index] = row;
      return { ...prev, components: updated };
    });
  };

  /** บันทึกวัตถุดิบผสม (เพิ่มใหม่ หรืออัปเดต) */
  const handleSaveMixed = () => {
    const { name, unit, yieldQty, components } = mixedForm;
    // ตรวจสอบข้อมูลจำเป็น
    if (!name.trim() || !yieldQty || components.length === 0) return;
    // ตรวจสอบว่าทุก component มีข้อมูลครบ
    const validComponents = components.filter(
      (c) => c.ingredientId && parseFloat(c.qty) > 0
    );
    if (validComponents.length === 0) return;

    const data = {
      name: name.trim(),
      unit,
      yieldQty: parseFloat(yieldQty),
      components: validComponents.map((c) => ({
        ingredientId: c.ingredientId,
        name: c.name,
        qty: parseFloat(c.qty),
        unit: c.unit,
        cost: c.cost,
      })),
    };

    if (editingMixedId) {
      updateMixedIngredient(editingMixedId, data);
    } else {
      addMixedIngredient(data);
    }
    setShowMixedModal(false);
  };

  /** ลบวัตถุดิบผสม (เปิด Modal ยืนยัน) */
  const handleDeleteMixed = (id, name) => {
    setDeletingItem({ id, name, type: 'mixed' });
  };

  // ==============================================
  // ตรวจสอบความสัมพันธ์ก่อนลบ (Business Rule)
  // ==============================================
  const usageWarnings = useMemo(() => {
    if (!deletingItem) return [];
    const warnings = [];

    if (deletingItem.type === 'simple') {
      // 1. ตรวจสอบวัตถุดิบผสม
      mixedIngredients.forEach(mix => {
        if (mix.components.some(comp => comp.ingredientId === deletingItem.id)) {
          warnings.push(`วัตถุดิบผสม: ${mix.name}`);
        }
      });
      // 2. ตรวจสอบสูตรสินค้า
      recipes.forEach(recipe => {
        if (recipe.ingredients.some(ing => ing.ingredientId === deletingItem.id)) {
          warnings.push(`สูตรสินค้า: ${recipe.name}`);
        }
      });
    } else if (deletingItem.type === 'mixed') {
      // ตรวจสอบสูตรสินค้า
      recipes.forEach(recipe => {
        if (recipe.ingredients.some(ing => ing.ingredientId === deletingItem.id)) {
          warnings.push(`สูตรสินค้า: ${recipe.name}`);
        }
      });
    } else if (deletingItem.type === 'simple-bulk') {
      deletingItem.ids.forEach(id => {
        const item = ingredients.find(ing => ing.id === id);
        if (!item) return;
        const deps = [];
        mixedIngredients.forEach(mix => {
          if (mix.components.some(comp => comp.ingredientId === id)) {
            deps.push(`ผสม: ${mix.name}`);
          }
        });
        recipes.forEach(recipe => {
          if (recipe.ingredients.some(ing => ing.ingredientId === id)) {
            deps.push(`สูตร: ${recipe.name}`);
          }
        });
        if (deps.length > 0) {
          warnings.push(`${item.name} (ใช้ใน ${deps.join(', ')})`);
        }
      });
    } else if (deletingItem.type === 'mixed-bulk') {
      deletingItem.ids.forEach(id => {
        const item = mixedIngredients.find(mix => mix.id === id);
        if (!item) return;
        const deps = [];
        recipes.forEach(recipe => {
          if (recipe.ingredients.some(ing => ing.ingredientId === id)) {
            deps.push(`สูตร: ${recipe.name}`);
          }
        });
        if (deps.length > 0) {
          warnings.push(`${item.name} (ใช้ใน ${deps.join(', ')})`);
        }
      });
    }

    return warnings;
  }, [deletingItem, mixedIngredients, recipes, ingredients]);

  /** ยืนยันการลบจริงจาก Modal */
  const handleDeleteConfirm = () => {
    if (!deletingItem) return;
    if (deletingItem.type === 'simple') {
      deleteIngredient(deletingItem.id);
    } else if (deletingItem.type === 'mixed') {
      deleteMixedIngredient(deletingItem.id);
    } else if (deletingItem.type === 'simple-bulk') {
      deletingItem.ids.forEach(id => deleteIngredient(id));
      setSelectedSimpleIds([]);
    } else if (deletingItem.type === 'mixed-bulk') {
      deletingItem.ids.forEach(id => deleteMixedIngredient(id));
      setSelectedMixedIds([]);
    }
    setDeletingItem(null);
  };

  // ---------- ฟังก์ชันการเลือกหลายรายการ (Bulk Actions) ----------
  const handleSelectSimple = (id) => {
    setSelectedSimpleIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllSimple = () => {
    const currentPageIds = paginatedIngredients.map(ing => ing.id);
    const allChecked = currentPageIds.every(id => selectedSimpleIds.includes(id));
    if (allChecked) {
      setSelectedSimpleIds(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      setSelectedSimpleIds(prev => [...new Set([...prev, ...currentPageIds])]);
    }
  };

  const handleSelectMixed = (id) => {
    setSelectedMixedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllMixed = () => {
    const currentPageIds = paginatedMixed.map(mix => mix.id);
    const allChecked = currentPageIds.every(id => selectedMixedIds.includes(id));
    if (allChecked) {
      setSelectedMixedIds(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      setSelectedMixedIds(prev => [...new Set([...prev, ...currentPageIds])]);
    }
  };

  const handleBulkDeleteClick = () => {
    if (activeTab === 'simple' && selectedSimpleIds.length > 0) {
      setDeletingItem({
        ids: selectedSimpleIds,
        name: `วัตถุดิบเดี่ยว ${selectedSimpleIds.length} รายการ`,
        type: 'simple-bulk'
      });
    } else if (activeTab === 'mixed' && selectedMixedIds.length > 0) {
      setDeletingItem({
        ids: selectedMixedIds,
        name: `วัตถุดิบผสม ${selectedMixedIds.length} รายการ`,
        type: 'mixed-bulk'
      });
    }
  };

  // ---------- ฟังก์ชันแสดงปุ่มแบ่งหน้า ----------
  const renderPagination = (currentPage, totalPages, onPageChange) => {
    if (totalPages <= 1) return null;
    
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    
    return (
      <div className="pagination no-print">
        <button
          className="pagination-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ย้อนกลับ
        </button>
        {pages.map(p => (
          <button
            key={p}
            className={`pagination-btn ${currentPage === p ? 'active' : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button
          className="pagination-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          ถัดไป
        </button>
      </div>
    );
  };

  // ==============================================
  // Render: UI ทั้งหมด
  // ==============================================
  return (
    <div className="animate-in">
      {/* ---------- หัวข้อหน้า ---------- */}
      <div className="page-header">
        <h1>📦 จัดการวัตถุดิบ</h1>
        <p>เพิ่ม แก้ไข และจัดการวัตถุดิบทั้งเดี่ยวและผสม พร้อมคำนวณต้นทุนอัตโนมัติ</p>
      </div>

      {/* ---------- การ์ดสรุปยอด ---------- */}
      <div className="ingredients-stats">
        <div className="ingredients-stat-card">
          <div className="stat-icon blue">
            <Package size={22} />
          </div>
          <div>
            <div className="stat-value">{ingredients.length}</div>
            <div className="stat-label">วัตถุดิบเดี่ยว</div>
          </div>
        </div>
        <div className="ingredients-stat-card">
          <div className="stat-icon purple">
            <FlaskConical size={22} />
          </div>
          <div>
            <div className="stat-value">{mixedIngredients.length}</div>
            <div className="stat-label">วัตถุดิบผสม</div>
          </div>
        </div>
        <div className="ingredients-stat-card">
          <div className="stat-icon green">
            <Beaker size={22} />
          </div>
          <div>
            <div className="stat-value">{ingredients.length + mixedIngredients.length}</div>
            <div className="stat-label">รวมทั้งหมด</div>
          </div>
        </div>
      </div>

      {/* ---------- แท็บสลับ วัตถุดิบเดี่ยว / วัตถุดิบผสม ---------- */}
      <div className="ingredients-tabs">
        <button
          className={`tab-btn ${activeTab === 'simple' ? 'active' : ''}`}
          onClick={() => setActiveTab('simple')}
        >
          <Package size={16} />
          วัตถุดิบเดี่ยว
          <span className="tab-count">{ingredients.length}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'mixed' ? 'active' : ''}`}
          onClick={() => setActiveTab('mixed')}
        >
          <FlaskConical size={16} />
          วัตถุดิบผสม
          <span className="tab-count">{mixedIngredients.length}</span>
        </button>
      </div>

      {/* ---------- แถบค้นหา + ปุ่มเพิ่ม ---------- */}
      <div className="toolbar">
        <div className="search-bar" style={{ display: 'flex', gap: '8px', flex: 1 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="form-control"
              placeholder="ค้นหาวัตถุดิบ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>
          {activeTab === 'simple' && (
            <select
              className="form-control"
              value={filterSubtype}
              onChange={(e) => setFilterSubtype(e.target.value)}
              style={{ width: '180px', padding: '0 8px', height: '40px', flexShrink: 0 }}
            >
              <option value="">ทุกประเภทวัตถุดิบ</option>
              {ingredientCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryIcon(cat.id)} {cat.name}
                </option>
              ))}
            </select>
          )}
        </div>
        {activeTab === 'simple' ? (
          <button className="btn btn-primary" onClick={handleOpenAddSimple}>
            <Plus size={16} />
            เพิ่มวัตถุดิบเดี่ยว
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleOpenAddMixed}>
            <Plus size={16} />
            เพิ่มวัตถุดิบผสม
          </button>
        )}
      </div>

      {/* ---------- แถบคำสั่งกลุ่ม (Bulk Actions Bar) ---------- */}
      {((activeTab === 'simple' && selectedSimpleIds.length > 0) ||
        (activeTab === 'mixed' && selectedMixedIds.length > 0)) && (
        <div className="bulk-actions-bar animate-in">
          <span>
            เลือกวัตถุดิบอยู่: {activeTab === 'simple' ? selectedSimpleIds.length : selectedMixedIds.length} รายการ
          </span>
          <button
            className="btn btn-sm btn-danger"
            onClick={handleBulkDeleteClick}
          >
            <Trash2 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            ลบรายการที่เลือก
          </button>
        </div>
      )}

      {/* ========================================
          แท็บ 1: ตารางวัตถุดิบเดี่ยว
          ======================================== */}
      {activeTab === 'simple' && (
        <div className="card animate-in">
          {filteredIngredients.length > 0 ? (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedIngredients.length > 0 && paginatedIngredients.every(ing => selectedSimpleIds.includes(ing.id))}
                        onChange={handleSelectAllSimple}
                      />
                    </th>
                    <th>ชื่อวัตถุดิบ</th>
                    <th>ประเภท</th>
                    <th className="text-right">ราคาซื้อ</th>
                    <th className="text-right">ปริมาณที่ซื้อ</th>
                    <th>หน่วย</th>
                    <th className="text-right">ราคา/หน่วย</th>
                    <th className="text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedIngredients.map((ing) => (
                    <tr
                      key={ing.id}
                      className={selectedSimpleIds.includes(ing.id) ? 'row-selected' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelectSimple(ing.id)}
                    >
                      <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedSimpleIds.includes(ing.id)}
                          onChange={() => handleSelectSimple(ing.id)}
                        />
                      </td>
                      <td className="text-bold">
                        <div>{ing.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'normal', marginTop: '2.5px' }}>
                          {getCategoryIcon(ing.categoryId || (ing.subtype === 'milk' ? 'ingcat-milk' : ing.subtype === 'supplement' ? 'ingcat-supplement' : 'ingcat-main'))} {getIngredientCategoryName(ing.categoryId || (ing.subtype === 'milk' ? 'ingcat-milk' : ing.subtype === 'supplement' ? 'ingcat-supplement' : 'ingcat-main'))}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-blue">เดี่ยว</span>
                      </td>
                      <td className="text-right">{formatCurrency(ing.purchasePrice)}</td>
                      <td className="text-right">{formatNumber(ing.purchaseQty)}</td>
                      <td>{ing.unit}</td>
                      <td className="text-right">
                        <span className="price-display">
                          {formatCurrency(ing.pricePerUnit)}
                          <span className="price-unit">/{ing.unit}</span>
                        </span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="action-buttons">
                          <button
                            className="btn-icon"
                            title="แก้ไข"
                            onClick={() => handleOpenEditSimple(ing)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="btn-icon danger"
                            title="ลบ"
                            onClick={() => handleDeleteSimple(ing.id, ing.name)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderPagination(simplePage, totalSimplePages, setSimplePage)}
            </div>
          ) : (
            /* แสดงเมื่อไม่มีข้อมูล */
            <div className="empty-state">
              <Package size={48} />
              <h3>ยังไม่มีวัตถุดิบเดี่ยว</h3>
              <p>เริ่มต้นเพิ่มวัตถุดิบตัวแรกเลย!</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================
          แท็บ 2: ตารางวัตถุดิบผสม
          ======================================== */}
      {activeTab === 'mixed' && (
        <div className="card animate-in">
          {filteredMixed.length > 0 ? (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedMixed.length > 0 && paginatedMixed.every(mix => selectedMixedIds.includes(mix.id))}
                        onChange={handleSelectAllMixed}
                      />
                    </th>
                    <th>ชื่อวัตถุดิบผสม</th>
                    <th>ประเภท</th>
                    <th>ส่วนประกอบ</th>
                    <th className="text-right">ปริมาณที่ได้</th>
                    <th>หน่วย</th>
                    <th className="text-right">ต้นทุนรวม</th>
                    <th className="text-right">ราคา/หน่วย</th>
                    <th className="text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedMixed.map((mix) => (
                    <tr
                      key={mix.id}
                      className={selectedMixedIds.includes(mix.id) ? 'row-selected' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelectMixed(mix.id)}
                    >
                      <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedMixedIds.includes(mix.id)}
                          onChange={() => handleSelectMixed(mix.id)}
                        />
                      </td>
                      <td className="text-bold">{mix.name}</td>
                      <td>
                        <span className="badge badge-purple">ผสม</span>
                      </td>
                      <td>
                        <div className="components-info">
                          <span className="components-count">
                            {mix.components.length} รายการ
                          </span>
                          <span className="components-names">
                            {mix.components.map((c) => c.name).join(', ')}
                          </span>
                        </div>
                      </td>
                      <td className="text-right">{formatNumber(mix.yieldQty)}</td>
                      <td>{mix.unit}</td>
                      <td className="text-right">{formatCurrency(mix.totalCost)}</td>
                      <td className="text-right">
                        <span className="price-display">
                          {formatCurrency(mix.pricePerUnit)}
                          <span className="price-unit">/{mix.unit}</span>
                        </span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="action-buttons">
                          <button
                            className="btn-icon"
                            title="แก้ไข"
                            onClick={() => handleOpenEditMixed(mix)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="btn-icon danger"
                            title="ลบ"
                            onClick={() => handleDeleteMixed(mix.id, mix.name)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderPagination(mixedPage, totalMixedPages, setMixedPage)}
            </div>
          ) : (
            /* แสดงเมื่อไม่มีข้อมูล */
            <div className="empty-state">
              <FlaskConical size={48} />
              <h3>ยังไม่มีวัตถุดิบผสม</h3>
              <p>สร้างวัตถุดิบผสมจากวัตถุดิบเดี่ยวที่มีอยู่</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================
          Modal: เพิ่ม/แก้ไขวัตถุดิบเดี่ยว
          ======================================== */}
      {showSimpleModal && (
        <div className="modal-overlay" onClick={() => setShowSimpleModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/* หัว Modal */}
            <div className="modal-header">
              <h2>
                {editingSimpleId ? '✏️ แก้ไขวัตถุดิบเดี่ยว' : '➕ เพิ่มวัตถุดิบเดี่ยว'}
              </h2>
              <button className="btn-icon" onClick={() => setShowSimpleModal(false)}>
                <X size={20} />
              </button>
            </div>

            {/* เนื้อหา Modal */}
            <div className="modal-body">
              {/* ชื่อวัตถุดิบ */}
              <div className="form-group">
                <label>ชื่อวัตถุดิบ</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="เช่น แป้งสาลี, น้ำตาลทราย"
                  value={simpleForm.name}
                  onChange={(e) =>
                    setSimpleForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              {/* ประเภทวัตถุดิบ */}
              <div className="form-group">
                <label>ประเภทวัตถุดิบ</label>
                <select
                  className="form-control"
                  value={simpleForm.categoryId || 'ingcat-main'}
                  onChange={(e) =>
                    setSimpleForm((prev) => ({ ...prev, categoryId: e.target.value }))
                  }
                >
                  {ingredientCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {getCategoryIcon(cat.id)} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* ราคาซื้อ + ปริมาณ */}
              <div className="form-row">
                <div className="form-group">
                  <label>ราคาซื้อ (บาท)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value={simpleForm.purchasePrice}
                    onChange={(e) =>
                      setSimpleForm((prev) => ({
                        ...prev,
                        purchasePrice: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>ปริมาณที่ซื้อ</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="0"
                    min="0"
                    step="0.01"
                    value={simpleForm.purchaseQty}
                    onChange={(e) =>
                      setSimpleForm((prev) => ({
                        ...prev,
                        purchaseQty: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {/* หน่วยวัด */}
              <div className="form-group">
                <label>หน่วยวัด</label>
                <select
                  className="form-control"
                  value={simpleForm.unit}
                  onChange={(e) =>
                    setSimpleForm((prev) => ({ ...prev, unit: e.target.value }))
                  }
                >
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              {/* แสดง Preview ราคาต่อหน่วยแบบ live */}
              {liveSimplePricePerUnit > 0 && (
                <div className="price-preview">
                  <span className="price-preview-label">
                    💡 ราคาต่อหน่วย (คำนวณอัตโนมัติ)
                  </span>
                  <span className="price-preview-value">
                    {formatCurrency(liveSimplePricePerUnit)}/{simpleForm.unit}
                  </span>
                </div>
              )}
            </div>

            {/* ท้าย Modal — ปุ่มบันทึก/ยกเลิก */}
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowSimpleModal(false)}
              >
                ยกเลิก
              </button>
              <button className="btn btn-primary" onClick={handleSaveSimple}>
                {editingSimpleId ? 'บันทึกการแก้ไข' : 'เพิ่มวัตถุดิบ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          Modal: เพิ่ม/แก้ไขวัตถุดิบผสม
          ======================================== */}
      {showMixedModal && (
        <div className="modal-overlay" onClick={() => setShowMixedModal(false)}>
          <div
            className="modal modal-wide"
            onClick={(e) => e.stopPropagation()}
          >
            {/* หัว Modal */}
            <div className="modal-header">
              <h2>
                {editingMixedId ? '✏️ แก้ไขวัตถุดิบผสม' : '➕ เพิ่มวัตถุดิบผสม'}
              </h2>
              <button className="btn-icon" onClick={() => setShowMixedModal(false)}>
                <X size={20} />
              </button>
            </div>

            {/* เนื้อหา Modal */}
            <div className="modal-body">
              {/* ชื่อ + หน่วย + ปริมาณที่ได้ */}
              <div className="form-group">
                <label>ชื่อวัตถุดิบผสม</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="เช่น น้ำเชื่อม, ซอสพริก"
                  value={mixedForm.name}
                  onChange={(e) =>
                    setMixedForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ปริมาณที่ได้ (Yield)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="0"
                    min="0"
                    step="0.01"
                    value={mixedForm.yieldQty}
                    onChange={(e) =>
                      setMixedForm((prev) => ({
                        ...prev,
                        yieldQty: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>หน่วยวัด</label>
                  <select
                    className="form-control"
                    value={mixedForm.unit}
                    onChange={(e) =>
                      setMixedForm((prev) => ({ ...prev, unit: e.target.value }))
                    }
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ---------- ส่วนประกอบ (Components) ---------- */}
              <div className="component-section">
                <div className="component-section-header">
                  <span className="component-section-title">
                    🧪 ส่วนประกอบ ({mixedForm.components.length} รายการ)
                  </span>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={handleAddComponentRow}
                  >
                    <Plus size={14} />
                    เพิ่มส่วนประกอบ
                  </button>
                </div>

                {/* รายการ component แต่ละแถว */}
                {mixedForm.components.length > 0 ? (
                  mixedForm.components.map((comp, index) => (
                    <div key={index} className="component-row">
                      {/* เลือกวัตถุดิบ */}
                      <div className="form-group">
                        <label>วัตถุดิบ</label>
                        <select
                          className="form-control"
                          value={comp.ingredientId}
                          onChange={(e) =>
                            handleComponentChange(index, 'ingredientId', e.target.value)
                          }
                        >
                          <option value="">-- เลือกวัตถุดิบ --</option>
                          {ingredients.map((ing) => (
                            <option key={ing.id} value={ing.id}>
                              {ing.name} ({formatCurrency(ing.pricePerUnit)}/{ing.unit})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* ปริมาณที่ใช้ */}
                      <div className="form-group">
                        <label>ปริมาณ {comp.unit && `(${comp.unit})`}</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="0"
                          min="0"
                          step="0.01"
                          value={comp.qty}
                          onChange={(e) =>
                            handleComponentChange(index, 'qty', e.target.value)
                          }
                        />
                      </div>

                      {/* ต้นทุนที่คำนวณได้ + ปุ่มลบ */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="component-cost">
                          <span className="cost-value">
                            {formatCurrency(comp.cost)}
                          </span>
                        </div>
                        <button
                          className="remove-component-btn"
                          title="ลบส่วนประกอบนี้"
                          onClick={() => handleRemoveComponentRow(index)}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  /* แสดงเมื่อยังไม่มี component */
                  <div className="empty-components">
                    กดปุ่ม "เพิ่มส่วนประกอบ" เพื่อเริ่มเพิ่มวัตถุดิบที่ต้องการผสม
                  </div>
                )}
              </div>

              {/* ---------- สรุปต้นทุนรวมแบบ live ---------- */}
              {mixedForm.components.length > 0 && (
                <div className="cost-summary">
                  <div className="cost-summary-row">
                    <span className="cost-summary-label">ต้นทุนรวมทั้งหมด</span>
                    <span className="cost-summary-value">
                      {formatCurrency(liveMixedTotalCost)}
                    </span>
                  </div>
                  <div className="cost-summary-row">
                    <span className="cost-summary-label">
                      ปริมาณที่ได้ (Yield)
                    </span>
                    <span className="cost-summary-value">
                      {mixedForm.yieldQty || 0} {mixedForm.unit}
                    </span>
                  </div>
                  <div className="cost-summary-row total">
                    <span className="cost-summary-label">
                      💰 ราคาต่อหน่วย
                    </span>
                    <span className="cost-summary-value">
                      {formatCurrency(liveMixedPricePerUnit)}/{mixedForm.unit}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* ท้าย Modal — ปุ่มบันทึก/ยกเลิก */}
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowMixedModal(false)}
              >
                ยกเลิก
              </button>
              <button className="btn btn-primary" onClick={handleSaveMixed}>
                {editingMixedId ? 'บันทึกการแก้ไข' : 'เพิ่มวัตถุดิบผสม'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          Modal: ยืนยันการลบวัตถุดิบ (พร้อมเตือนการใช้งาน)
          ======================================== */}
      {deletingItem && (
        <div className="modal-overlay" onClick={() => {
    setDeletingItem(null);
  }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>ยืนยันการลบวัตถุดิบ</h2>
              <button className="btn-icon" onClick={() => setDeletingItem(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body text-center" style={{ padding: 'var(--spacing-lg)' }}>
              <div style={{ color: 'var(--color-red)', marginBottom: 'var(--spacing-md)' }}>
                <Trash2 size={48} style={{ display: 'inline-block' }} />
              </div>
              <p style={{ fontSize: '1rem', fontWeight: '600', marginBottom: 'var(--spacing-sm)' }}>
                คุณต้องการลบ "{deletingItem.name}" ใช่หรือไม่?
              </p>
              
              {usageWarnings.length > 0 ? (
                <div style={{
                  background: 'var(--color-red-light)',
                  border: '1px dashed var(--color-red)',
                  borderRadius: 'var(--border-radius-sm)',
                  padding: 'var(--spacing-md)',
                  marginTop: 'var(--spacing-md)',
                  textAlign: 'left'
                }}>
                  <p style={{ color: 'var(--color-red)', fontWeight: '600', fontSize: '0.85rem', marginBottom: '6px' }}>
                    ⚠️ คำเตือน: วัตถุดิบนี้กำลังถูกใช้งานอยู่ใน:
                  </p>
                  <ul style={{ paddingLeft: '20px', fontSize: '0.82rem', color: '#7f1d1d' }}>
                    {usageWarnings.map((w, index) => (
                      <li key={index} style={{ marginBottom: '2px' }}>{w}</li>
                    ))}
                  </ul>
                  <p style={{ fontSize: '0.78rem', color: '#991b1b', marginTop: '8px', lineHeight: '1.4' }}>
                    * การลบจะทำให้ส่วนประกอบในวัตถุดิบผสมหรือสูตรสินค้าด้านบนมีข้อมูลไม่สมบูรณ์
                  </p>
                </div>
              ) : (
                <p className="text-secondary" style={{ fontSize: '0.85rem' }}>
                  การดำเนินการนี้ไม่สามารถย้อนกลับได้
                </p>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setDeletingItem(null)}
              >
                ยกเลิก
              </button>
              <button className="btn btn-danger" onClick={handleDeleteConfirm}>
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
