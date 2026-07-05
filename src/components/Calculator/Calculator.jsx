/**
 * ==============================================
 * Calculator.jsx — หน้าคำนวณต้นทุนสินค้า
 * ==============================================
 * คำนวณต้นทุนแบบ Step-by-Step:
 * 1. เลือกสินค้า (จากสูตร)
 * 2. เลือกบรรจุภัณฑ์
 * 3. คำนวณกำไร
 * 4. บันทึกผลลัพธ์
 */

import { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import {
  Calculator as CalculatorIcon,
  Package,
  TrendingUp,
  Save,
  CheckCircle,
  Plus,
  Trash2,
  ShoppingBag,
  ChefHat,
} from 'lucide-react';
import './Calculator.css';

export default function Calculator({ onPageChange }) {
  // ---------- ดึงข้อมูลจาก Context ----------
  const {
    categories,
    recipes,
    getCategoryName,
    getRecipeById,
    addCalculation,
    editingCalculation,
    setEditingCalculation,
    updateCalculation,
  } = useAppContext();

  // ---------- State สำหรับขั้นตอนที่ 1: เลือกสินค้า ----------
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedRecipeId, setSelectedRecipeId] = useState('');

  // ---------- State สำหรับขั้นตอนที่ 2: บรรจุภัณฑ์ (กู้คืนจาก localStorage) ----------
  const [packagingItems, setPackagingItems] = useState(() => {
    try {
      const saved = localStorage.getItem('costycraft_persisted_packaging');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('โหลดข้อมูลบรรจุภัณฑ์ไม่สำเร็จ:', e);
    }
    // รายการเริ่มต้นกรณีเปิดแอปครั้งแรก
    return [
      { id: 'default-cup', name: 'แก้ว', price: '1.50' },
      { id: 'default-lid', name: 'ฝา', price: '0.50' },
      { id: 'default-straw', name: 'หลอด', price: '0.25' },
      { id: 'default-seal', name: 'ซีลแก้ว', price: '0.10' },
      { id: 'default-bag', name: 'ถุง', price: '0.50' }
    ];
  });

  // ---------- State สำหรับขั้นตอนที่ 3: อัตรากำไร / ราคาขาย ----------
  const [lastEdited, setLastEdited] = useState('margin'); // 'margin' หรือ 'price'
  const [profitMargin, setProfitMargin] = useState('30');   // อัตรากำไร (%) ที่ป้อน
  const [customPrice, setCustomPrice] = useState('50');     // ราคาขาย (บาท) ที่ป้อน

  // ---------- State สำหรับขั้นตอนที่ 4: บันทึกผล ----------
  const [saved, setSaved] = useState(false);

  // ---------- เซฟบรรจุภัณฑ์อัตโนมัติลง localStorage (เฉพาะเวลาปกติ ไม่ได้แก้ไขข้อมูลประวัติ) ----------
  useEffect(() => {
    if (!editingCalculation) {
      try {
        localStorage.setItem('costycraft_persisted_packaging', JSON.stringify(packagingItems));
      } catch (e) {
        console.error('บันทึกข้อมูลบรรจุภัณฑ์ไม่สำเร็จ:', e);
      }
    }
  }, [packagingItems, editingCalculation]);

  // ---------- กรองสูตรตามประเภทที่เลือก ----------
  const filteredRecipes = useMemo(() => {
    if (!selectedCategoryId) return recipes;
    return recipes.filter(recipe => recipe.categoryId === selectedCategoryId);
  }, [selectedCategoryId, recipes]);

  // ---------- ดึงข้อมูลสูตรที่เลือก ----------
  const selectedRecipe = useMemo(() => {
    if (!selectedRecipeId) return null;
    return getRecipeById(selectedRecipeId);
  }, [selectedRecipeId, getRecipeById]);

  // ---------- คำนวณต้นทุนบรรจุภัณฑ์รวม ----------
  const totalPackagingCost = useMemo(() => {
    return packagingItems
      .reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
  }, [packagingItems]);

  // ---------- คำนวณผลลัพธ์ทั้งหมด ----------
  const calculationResult = useMemo(() => {
    if (!selectedRecipe) return null;

    const ingredientCost = selectedRecipe.totalIngredientCost || 0;
    const totalCost = ingredientCost + totalPackagingCost;

    let margin = 0;
    let sellingPrice = 0;
    let profit = 0;

    // คำนวณราคาขายแนะนำจากเปอร์เซ็นต์กำไรเป้าหมายเสมอ (เพื่อใช้บันทึกเป็นคู่มืออ้างอิง)
    const marginVal = parseFloat(profitMargin);
    const targetMargin = isNaN(marginVal) ? 0 : marginVal;
    const recommendedPrice = targetMargin < 100 ? totalCost / (1 - targetMargin / 100) : 0;

    if (lastEdited === 'margin') {
      margin = targetMargin;
      sellingPrice = recommendedPrice;
      profit = sellingPrice - totalCost;
    } else {
      const priceVal = parseFloat(customPrice);
      sellingPrice = isNaN(priceVal) ? 0 : priceVal;
      profit = sellingPrice - totalCost;
      // อัตรากำไร (%) = (กำไร / ราคาขาย) * 100
      margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;
    }

    return {
      ingredientCost,
      packagingCost: totalPackagingCost,
      totalCost,
      profitMargin: margin,
      sellingPrice,
      profit,
      recommendedPrice, // ส่งออกราคาแนะนำ
    };
  }, [selectedRecipe, totalPackagingCost, profitMargin, customPrice, lastEdited]);

  // ---------- โหลดข้อมูลเมื่อเป็นโหมดแก้ไข (Edit Mode) ----------
  useEffect(() => {
    if (editingCalculation) {
      setSelectedCategoryId(editingCalculation.categoryId || '');
      setSelectedRecipeId(editingCalculation.recipeId || '');
      
      // คืนค่ารายการบรรจุภัณฑ์
      if (Array.isArray(editingCalculation.packagingList)) {
        setPackagingItems(editingCalculation.packagingList);
      } else if (editingCalculation.packaging && editingCalculation.packaging !== '-') {
        // Fallback สำหรับข้อมูลเก่า: แปลง string เป็น array และเฉลี่ยราคา
        const names = editingCalculation.packaging.split(', ');
        const costPerItem = (editingCalculation.packagingCost || 0) / (names.length || 1);
        setPackagingItems(names.map((name, idx) => ({
          id: `pkg-fallback-${idx}-${Date.now()}`,
          name,
          price: costPerItem.toFixed(2),
        })));
      } else {
        setPackagingItems([]);
      }

      // คืนค่าอัตรากำไรและราคาขาย
      setProfitMargin((editingCalculation.profitMargin || 0).toFixed(1));
      setCustomPrice((editingCalculation.sellingPrice || 0).toFixed(2));
      setLastEdited('price'); // เน้นราคาที่เคยป้อนจริง
      setSaved(false);
    }
  }, [editingCalculation]);

  // ---------- ยกเลิกการแก้ไข ----------
  const handleCancelEdit = () => {
    setEditingCalculation(null);
    setSelectedCategoryId('');
    setSelectedRecipeId('');
    
    // คืนค่าบรรจุภัณฑ์มาตรฐานจาก localStorage
    try {
      const saved = localStorage.getItem('costycraft_persisted_packaging');
      if (saved) {
        setPackagingItems(JSON.parse(saved));
      } else {
        setPackagingItems([]);
      }
    } catch (e) {
      console.error(e);
      setPackagingItems([]);
    }

    setProfitMargin('30');
    setCustomPrice('50');
    setLastEdited('margin');
    setSaved(false);
  };

  // ---------- จัดการเปลี่ยนประเภทสินค้า ----------
  const handleCategoryChange = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setSelectedRecipeId(''); // รีเซ็ตสูตรที่เลือก
    setSaved(false);
  };

  // ---------- จัดการเปลี่ยนสูตรสินค้า ----------
  const handleRecipeChange = (recipeId) => {
    setSelectedRecipeId(recipeId);
    setSaved(false);
  };

  // ---------- เพิ่มบรรจุภัณฑ์ ----------
  const addPackagingItem = () => {
    setPackagingItems(prev => [
      ...prev,
      {
        id: `pkg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name: '',
        price: '',
      },
    ]);
    setSaved(false);
  };

  // ---------- ลบบรรจุภัณฑ์ ----------
  const removePackagingItem = (id) => {
    setPackagingItems(prev => prev.filter(item => item.id !== id));
    setSaved(false);
  };

  // ---------- แก้ไขรายละเอียดบรรจุภัณฑ์ ----------
  const updatePackagingItem = (id, field, value) => {
    setPackagingItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
    setSaved(false);
  };

  // ---------- รวมชื่อบรรจุภัณฑ์สำหรับบันทึก ----------
  const getSelectedPackagingNames = () => {
    return packagingItems
      .filter(item => item.name.trim())
      .map(item => item.name)
      .join(', ') || '-';
  };

  // ---------- บันทึกผลการคำนวณ ----------
  const handleSave = () => {
    if (!selectedRecipe || !calculationResult) return;

    const data = {
      recipeId: selectedRecipe.id,
      recipeName: selectedRecipe.name,
      categoryId: selectedRecipe.categoryId,
      ingredientCost: calculationResult.ingredientCost,
      packaging: getSelectedPackagingNames(),
      packagingList: packagingItems,
      packagingCost: calculationResult.packagingCost,
      totalCost: calculationResult.totalCost,
      profitMargin: calculationResult.profitMargin,
      sellingPrice: calculationResult.sellingPrice,
      profit: calculationResult.profit,
      recommendedPrice: calculationResult.recommendedPrice,
    };

    if (editingCalculation) {
      updateCalculation(editingCalculation.id, data);
      setEditingCalculation(null); // เคลียร์สถานะการแก้ไข
      
      // คืนค่าบรรจุภัณฑ์มาตรฐานกลับมา
      try {
        const saved = localStorage.getItem('costycraft_persisted_packaging');
        if (saved) {
          setPackagingItems(JSON.parse(saved));
        }
      } catch (e) {
        console.error(e);
      }

      if (onPageChange) {
        onPageChange('reports'); // ย้ายกลับไปหน้ารายงานทันทีหลังอัปเดต!
      }
    } else {
      addCalculation(data);
      setSaved(true);
      // ซ่อนข้อความสำเร็จหลัง 3 วินาที
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // ---------- ฟอร์แมตตัวเลขเป็นสกุลเงิน ----------
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value || 0);
  };

  // ---------- จัดการการเปลี่ยนข้อมูล อัตรากำไร / ราคาขาย ----------
  const handleMarginChange = (val) => {
    setLastEdited('margin');
    setProfitMargin(val);
    setSaved(false);
  };

  const handlePriceChange = (val) => {
    setLastEdited('price');
    setCustomPrice(val);
    setSaved(false);
  };

  // ค่าที่จะแสดงในช่องกรอก (คำนวณสลับกันเพื่อไม่ให้ค่าขัดแย้งกัน)
  const displayMargin = lastEdited === 'margin'
    ? profitMargin
    : (calculationResult ? calculationResult.profitMargin.toFixed(1) : '');

  const displayPrice = lastEdited === 'price'
    ? customPrice
    : (calculationResult ? calculationResult.sellingPrice.toFixed(2) : '');

  return (
    <div className="animate-in">
      {/* ---------- หัวข้อหน้า ---------- */}
      <div className="page-header">
        <h1>คำนวณต้นทุน</h1>
        <p>คำนวณต้นทุนสินค้าพร้อมกำหนดราคาขายและอัตรากำไรที่ต้องการ</p>
      </div>

      {/* ---------- แถบคำเตือนโหมดแก้ไข (Edit Mode Banner) ---------- */}
      {editingCalculation && (
        <div style={{
          background: 'var(--color-blue-light)',
          border: '1px dashed var(--color-blue)',
          borderRadius: 'var(--border-radius-sm)',
          padding: '12px 16px',
          marginBottom: 'var(--spacing-md)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: 'var(--shadow-sm)'
        }} className="animate-in">
          <span style={{ color: '#1e3a8a', fontWeight: '600', fontSize: '0.9rem' }}>
            ✏️ กำลังแก้ไขผลการคำนวณของ &ldquo;{editingCalculation.recipeName}&rdquo; (บันทึกเพื่ออัปเดตข้อมูลในหน้ารายงาน)
          </span>
          <button
            className="btn btn-sm btn-secondary"
            onClick={handleCancelEdit}
          >
            ยกเลิกการแก้ไข
          </button>
        </div>
      )}

      {/* ---------- ขั้นตอนทั้งหมด ---------- */}
      <div className="calc-steps">
        {/* ========== ขั้นตอนที่ 1: เลือกสินค้า ========== */}
        <div className="calc-step">
          <div className="step-header">
            <div className="step-number">1</div>
            <div>
              <div className="step-title">เลือกสินค้า</div>
              <div className="step-subtitle">เลือกประเภทและสูตรสินค้าที่ต้องการคำนวณ</div>
            </div>
          </div>

          {/* ตัวเลือกประเภทและสูตร */}
          <div className="form-row">
            <div className="form-group">
              <label>
                <ShoppingBag size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                เลือกประเภทสินค้า
              </label>
              <select
                className="form-control"
                value={selectedCategoryId}
                onChange={e => handleCategoryChange(e.target.value)}
              >
                <option value="">-- ทุกประเภท --</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>
                <ChefHat size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                เลือกสินค้า
              </label>
              <select
                className="form-control"
                value={selectedRecipeId}
                onChange={e => handleRecipeChange(e.target.value)}
              >
                <option value="">-- เลือกสินค้า --</option>
                {filteredRecipes.map(recipe => (
                  <option key={recipe.id} value={recipe.id}>{recipe.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* แสดงสรุปวัตถุดิบเมื่อเลือกสูตรแล้ว */}
          {selectedRecipe && (
            <div className="ingredient-summary animate-in">
              <div className="ingredient-summary-header">
                <h4>รายการวัตถุดิบ — {selectedRecipe.name}</h4>
                <span className="badge badge-blue">
                  {getCategoryName(selectedRecipe.categoryId)}
                </span>
              </div>
              <div className="ingredient-list">
                {selectedRecipe.ingredients && selectedRecipe.ingredients.map((ing, index) => (
                  <div key={index} className="ingredient-item">
                    <span>{ing.name}</span>
                    <span className="font-mono">{formatCurrency(ing.totalCost)} ฿</span>
                  </div>
                ))}
                <div className="ingredient-total">
                  <span>ต้นทุนวัตถุดิบรวม</span>
                  <span className="font-mono">{formatCurrency(selectedRecipe.totalIngredientCost)} ฿</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ========== ขั้นตอนที่ 2: บรรจุภัณฑ์ ========== */}
        <div className="calc-step">
          <div className="step-header">
            <div className="step-number">2</div>
            <div>
              <div className="step-title">บรรจุภัณฑ์</div>
              <div className="step-subtitle">เลือกบรรจุภัณฑ์และปรับราคาตามต้องการ</div>
            </div>
          </div>

          {/* รายการบรรจุภัณฑ์กำหนดเองทั้งหมด */}
          <div className="packaging-list">
            {packagingItems.length > 0 ? (
              packagingItems.map(item => (
                <div key={item.id} className="custom-packaging-item animate-in" style={{ borderStyle: 'solid', borderColor: 'var(--border-color)', background: 'var(--bg-primary)' }}>
                  <Package size={16} style={{ color: 'var(--color-blue)', flexShrink: 0 }} />
                  <input
                    type="text"
                    className="packaging-name-input"
                    placeholder="เช่น กล่องใส่เค้ก, ถุงกระดาษ..."
                    value={item.name}
                    onChange={e => updatePackagingItem(item.id, 'name', e.target.value)}
                  />
                  <input
                    type="number"
                    className="packaging-price-input"
                    placeholder="ราคา"
                    value={item.price}
                    onChange={e => updatePackagingItem(item.id, 'price', e.target.value)}
                    min="0"
                    step="0.1"
                  />
                  <span className="packaging-unit">฿/ชิ้น</span>
                  <button
                    className="btn-icon danger"
                    onClick={() => removePackagingItem(item.id)}
                    title="ลบ"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <div className="empty-state" style={{ padding: 'var(--spacing-md)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-sm)' }}>
                <Package size={28} />
                <p style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
                  ไม่มีข้อมูลต้นทุนบรรจุภัณฑ์สำหรับสูตรนี้ (หากไม่มี ไม่ต้องระบุ)
                </p>
              </div>
            )}
          </div>

          {/* ปุ่มเพิ่มบรรจุภัณฑ์ */}
          <button className="add-custom-btn" onClick={addPackagingItem}>
            <Plus size={16} />
            เพิ่มบรรจุภัณฑ์
          </button>

          {/* สรุปต้นทุนบรรจุภัณฑ์ */}
          <div className="packaging-total">
            <span>ต้นทุนบรรจุภัณฑ์รวม</span>
            <span className="font-mono">{formatCurrency(totalPackagingCost)} ฿</span>
          </div>
        </div>

        {/* ========== ขั้นตอนที่ 3: คำนวณกำไร ========== */}
        <div className="calc-step">
          <div className="step-header">
            <div className="step-number">3</div>
            <div>
              <div className="step-title">คำนวณกำไร</div>
              <div className="step-subtitle">กำหนดอัตรากำไรที่ต้องการเพื่อคำนวณราคาขาย</div>
            </div>
          </div>

          {/* ช่องกำหนดวิธีการคำนวณราคาขาย (ระบุ % กำไร หรือ กำหนดราคาขายเอง) */}
          <div className="form-row" style={{ marginTop: 'var(--spacing-md)' }}>
            {/* คอลัมน์ 1: เปอร์เซ็นต์กำไร */}
            <div className="form-group">
              <label>
                <TrendingUp size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                อัตรากำไรที่ต้องการ (%)
              </label>
              <input
                type="number"
                className="form-control"
                value={displayMargin}
                onChange={e => handleMarginChange(e.target.value)}
                min="-100"
                max="99"
                step="1"
                placeholder="เช่น 30"
              />
              <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                ระบบจะคำนวณราคาขายแนะนำจากเปอร์เซ็นต์กำไรที่ป้อน
              </span>
            </div>

            {/* คอลัมน์ 2: กำหนดราคาขายเอง */}
            <div className="form-group">
              <label>
                <CalculatorIcon size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                หรือกำหนดราคาขายเอง (บาท)
              </label>
              <input
                type="number"
                className="form-control"
                value={displayPrice}
                onChange={e => handlePriceChange(e.target.value)}
                min="0"
                step="1"
                placeholder="เช่น 50"
              />
              <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                ระบุราคาที่ต้องการขาย ระบบจะคำนวณสัดส่วน % กำไรให้โดยอัตโนมัติ
              </span>
            </div>
          </div>

          {/* การ์ดสรุปผลลัพธ์ */}
          {calculationResult && selectedRecipe && (
            <div className="result-card animate-in">
              <div className="result-card-title">
                <CalculatorIcon size={18} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                สรุปผลการคำนวณ — {selectedRecipe.name}
              </div>

              <div className="result-grid">
                {/* ต้นทุนวัตถุดิบ */}
                <div className="result-item">
                  <label>ต้นทุนวัตถุดิบ</label>
                  <div className="value font-mono">{formatCurrency(calculationResult.ingredientCost)} ฿</div>
                </div>

                {/* ต้นทุนบรรจุภัณฑ์ */}
                <div className="result-item">
                  <label>ต้นทุนบรรจุภัณฑ์</label>
                  <div className="value font-mono">{formatCurrency(calculationResult.packagingCost)} ฿</div>
                </div>

                {/* ต้นทุนรวม */}
                <div className="result-item highlight">
                  <label>ต้นทุนรวม</label>
                  <div className="value font-mono">{formatCurrency(calculationResult.totalCost)} ฿</div>
                </div>

                {/* ราคาขายแนะนำ */}
                <div className="result-item highlight">
                  <label>ราคาขายแนะนำ</label>
                  <div className="value font-mono">{formatCurrency(calculationResult.sellingPrice)} ฿</div>
                </div>

                {/* กำไรต่อชิ้น */}
                <div className="result-item profit">
                  <label>กำไรต่อชิ้น</label>
                  <div className="value font-mono">{formatCurrency(calculationResult.profit)} ฿</div>
                </div>

                {/* อัตรากำไร */}
                <div className="result-item profit">
                  <label>อัตรากำไร</label>
                  <div className="value font-mono">{calculationResult.profitMargin}%</div>
                </div>
              </div>

              {/* ========== ขั้นตอนที่ 4: บันทึกผล ========== */}
              <div className="save-section">
                <button
                  className="btn btn-success"
                  onClick={handleSave}
                  disabled={saved}
                >
                  <Save size={16} />
                  {saved ? 'บันทึกแล้ว' : (editingCalculation ? 'บันทึกการแก้ไข' : 'บันทึกผลการคำนวณ')}
                </button>

                {saved && (
                  <div className="success-message animate-in">
                    <CheckCircle size={18} />
                    บันทึกผลการคำนวณเรียบร้อยแล้ว!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* กรณียังไม่ได้เลือกสูตร */}
          {!selectedRecipe && (
            <div className="empty-state" style={{ padding: 'var(--spacing-lg)' }}>
              <CalculatorIcon size={40} />
              <h3>กรุณาเลือกสินค้า</h3>
              <p>เลือกสินค้าในขั้นตอนที่ 1 เพื่อเริ่มคำนวณต้นทุน</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
