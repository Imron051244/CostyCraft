/**
 * ==============================================
 * mockData.js — ข้อมูลตัวอย่างเริ่มต้น (Mock Data)
 * ==============================================
 * ไฟล์นี้เก็บข้อมูลตัวอย่างที่จะถูกโหลดเมื่อเปิดใช้งานระบบครั้งแรก
 * ช่วยให้ผู้ใช้เห็นตัวอย่างการทำงานของระบบได้ทันทีโดยไม่ต้องเพิ่มข้อมูลเอง
 */

// ---------- ประเภทเมนู (Categories) ----------
export const defaultCategories = [
  { id: 'cat-1', name: 'เครื่องดื่มร้อน', description: 'กาแฟ ชา โกโก้ ร้อน' },
  { id: 'cat-2', name: 'เครื่องดื่มเย็น', description: 'กาแฟเย็น ชาเย็น ปั่น' },
  { id: 'cat-3', name: 'เบเกอรี่', description: 'ขนมปัง เค้ก คุกกี้' },
];

// ---------- วัตถุดิบเดี่ยว (Simple Ingredients) ----------
export const defaultIngredients = [
  {
    id: 'ing-1',
    name: 'เมล็ดกาแฟคั่ว',
    type: 'simple',           // ประเภท: วัตถุดิบเดี่ยว
    purchasePrice: 250,       // ราคาซื้อ (บาท)
    purchaseQty: 1000,        // ปริมาณที่ซื้อ
    unit: 'กรัม',             // หน่วย
    pricePerUnit: 0.25,       // ราคาต่อหน่วย (คำนวณอัตโนมัติ)
  },
  {
    id: 'ing-2',
    name: 'นมสด',
    type: 'simple',
    purchasePrice: 60,
    purchaseQty: 1000,
    unit: 'มิลลิลิตร',
    pricePerUnit: 0.06,
  },
  {
    id: 'ing-3',
    name: 'น้ำเชื่อม',
    type: 'simple',
    purchasePrice: 40,
    purchaseQty: 1000,
    unit: 'มิลลิลิตร',
    pricePerUnit: 0.04,
  },
  {
    id: 'ing-4',
    name: 'น้ำตาลทราย',
    type: 'simple',
    purchasePrice: 30,
    purchaseQty: 1000,
    unit: 'กรัม',
    pricePerUnit: 0.03,
  },
  {
    id: 'ing-5',
    name: 'ผงโกโก้',
    type: 'simple',
    purchasePrice: 180,
    purchaseQty: 500,
    unit: 'กรัม',
    pricePerUnit: 0.36,
  },
  {
    id: 'ing-6',
    name: 'ชาเขียวมัทฉะ',
    type: 'simple',
    purchasePrice: 350,
    purchaseQty: 200,
    unit: 'กรัม',
    pricePerUnit: 1.75,
  },
  {
    id: 'ing-7',
    name: 'น้ำแข็ง',
    type: 'simple',
    purchasePrice: 20,
    purchaseQty: 2000,
    unit: 'กรัม',
    pricePerUnit: 0.01,
  },
  {
    id: 'ing-8',
    name: 'วิปครีม',
    type: 'simple',
    purchasePrice: 120,
    purchaseQty: 500,
    unit: 'มิลลิลิตร',
    pricePerUnit: 0.24,
  },
];

// ---------- วัตถุดิบผสม (Mixed/Composite Ingredients) ----------
export const defaultMixedIngredients = [
  {
    id: 'mix-1',
    name: 'นมผสมน้ำเชื่อม',
    type: 'mixed',             // ประเภท: วัตถุดิบผสม
    unit: 'มิลลิลิตร',
    // ส่วนผสม: วัตถุดิบที่นำมาผสมกัน
    components: [
      { ingredientId: 'ing-2', name: 'นมสด', qty: 500, unit: 'มิลลิลิตร', cost: 30 },
      { ingredientId: 'ing-3', name: 'น้ำเชื่อม', qty: 100, unit: 'มิลลิลิตร', cost: 4 },
    ],
    yieldQty: 600,             // ปริมาณผลลัพธ์ที่ได้จากการผสม
    totalCost: 34,             // ต้นทุนรวมของส่วนผสมทั้งหมด
    pricePerUnit: 0.0567,      // ราคาต่อหน่วย (totalCost / yieldQty)
  },
];

// ---------- สูตรสินค้า (Recipes) ----------
export const defaultRecipes = [
  {
    id: 'recipe-1',
    name: 'ลาเต้เย็น',
    categoryId: 'cat-2',       // ประเภท: เครื่องดื่มเย็น
    ingredients: [
      { ingredientId: 'ing-1', name: 'เมล็ดกาแฟคั่ว', qty: 20, unit: 'กรัม', costPerUnit: 0.25, totalCost: 5.00 },
      { ingredientId: 'ing-2', name: 'นมสด', qty: 150, unit: 'มิลลิลิตร', costPerUnit: 0.06, totalCost: 9.00 },
      { ingredientId: 'ing-7', name: 'น้ำแข็ง', qty: 200, unit: 'กรัม', costPerUnit: 0.01, totalCost: 2.00 },
    ],
    totalIngredientCost: 16.00, // ต้นทุนวัตถุดิบรวม
  },
  {
    id: 'recipe-2',
    name: 'มัทฉะลาเต้เย็น',
    categoryId: 'cat-2',
    ingredients: [
      { ingredientId: 'ing-6', name: 'ชาเขียวมัทฉะ', qty: 10, unit: 'กรัม', costPerUnit: 1.75, totalCost: 17.50 },
      { ingredientId: 'ing-2', name: 'นมสด', qty: 180, unit: 'มิลลิลิตร', costPerUnit: 0.06, totalCost: 10.80 },
      { ingredientId: 'ing-3', name: 'น้ำเชื่อม', qty: 30, unit: 'มิลลิลิตร', costPerUnit: 0.04, totalCost: 1.20 },
      { ingredientId: 'ing-7', name: 'น้ำแข็ง', qty: 200, unit: 'กรัม', costPerUnit: 0.01, totalCost: 2.00 },
    ],
    totalIngredientCost: 31.50,
  },
  {
    id: 'recipe-3',
    name: 'โกโก้ร้อน',
    categoryId: 'cat-1',
    ingredients: [
      { ingredientId: 'ing-5', name: 'ผงโกโก้', qty: 25, unit: 'กรัม', costPerUnit: 0.36, totalCost: 9.00 },
      { ingredientId: 'ing-2', name: 'นมสด', qty: 200, unit: 'มิลลิลิตร', costPerUnit: 0.06, totalCost: 12.00 },
      { ingredientId: 'ing-4', name: 'น้ำตาลทราย', qty: 15, unit: 'กรัม', costPerUnit: 0.03, totalCost: 0.45 },
    ],
    totalIngredientCost: 21.45,
  },
];

// ---------- ผลการคำนวณต้นทุน (Calculations) ----------
export const defaultCalculations = [
  {
    id: 'calc-1',
    recipeId: 'recipe-1',
    recipeName: 'ลาเต้เย็น',
    categoryId: 'cat-2',
    ingredientCost: 16.00,
    // บรรจุภัณฑ์
    packaging: [
      { name: 'แก้ว', price: 3.50 },
      { name: 'ฝา', price: 1.00 },
      { name: 'หลอด', price: 0.50 },
    ],
    packagingCost: 5.00,
    totalCost: 21.00,           // ต้นทุนรวม
    profitMargin: 60,           // อัตรากำไร (%)
    sellingPrice: 52.50,        // ราคาขายแนะนำ
    profit: 31.50,              // กำไร (บาท)
    calculatedAt: '2026-07-04T10:30:00Z',
  },
  {
    id: 'calc-2',
    recipeId: 'recipe-3',
    recipeName: 'โกโก้ร้อน',
    categoryId: 'cat-1',
    ingredientCost: 21.45,
    packaging: [
      { name: 'แก้ว', price: 4.00 },
      { name: 'ฝา', price: 1.00 },
    ],
    packagingCost: 5.00,
    totalCost: 26.45,
    profitMargin: 50,
    sellingPrice: 52.90,
    profit: 26.45,
    calculatedAt: '2026-07-04T11:00:00Z',
  },
];
