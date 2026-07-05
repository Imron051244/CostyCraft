/**
 * ==============================================
 * AppContext.jsx — ศูนย์กลางการจัดการข้อมูลของระบบ
 * ==============================================
 * ใช้ React Context API เพื่อจัดการข้อมูลทั้งหมดของระบบ
 * - ประเภทเมนู (Categories)
 * - วัตถุดิบเดี่ยว (Ingredients) และวัตถุดิบผสม (Mixed Ingredients)
 * - สูตรสินค้า (Recipes)
 * - ผลการคำนวณต้นทุน (Calculations)
 * 
 * ข้อมูลทั้งหมดจะถูกบันทึกลง localStorage โดยอัตโนมัติ
 * เมื่อเปิดใช้งานครั้งแรก จะโหลดข้อมูลตัวอย่างจาก mockData.js
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  defaultCategories,
  defaultIngredients,
  defaultMixedIngredients,
  defaultRecipes,
  defaultCalculations,
} from '../data/mockData';

// ---------- สร้าง Context ----------
const AppContext = createContext();

// ---------- Key สำหรับเก็บข้อมูลใน localStorage ----------
const STORAGE_KEYS = {
  CATEGORIES: 'costycraft_categories',
  INGREDIENTS: 'costycraft_ingredients',
  MIXED_INGREDIENTS: 'costycraft_mixed_ingredients',
  RECIPES: 'costycraft_recipes',
  CALCULATIONS: 'costycraft_calculations',
  INGREDIENT_CATEGORIES: 'costycraft_ingredient_categories',
  INITIALIZED: 'costycraft_initialized', // ใช้ตรวจสอบว่าโหลด mock data แล้วหรือยัง
};

/**
 * ฟังก์ชันช่วยสำหรับโหลดข้อมูลจาก localStorage
 * @param {string} key - Key ที่ใช้เก็บใน localStorage
 * @param {any} defaultValue - ค่าเริ่มต้นถ้าไม่พบข้อมูล
 * @returns {any} ข้อมูลที่โหลดได้ หรือค่าเริ่มต้น
 */
function loadFromStorage(key, defaultValue) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error(`เกิดข้อผิดพลาดในการโหลดข้อมูล [${key}]:`, error);
    return defaultValue;
  }
}

/**
 * ฟังก์ชันช่วยสำหรับบันทึกข้อมูลลง localStorage
 * @param {string} key - Key ที่ใช้เก็บใน localStorage
 * @param {any} value - ข้อมูลที่ต้องการบันทึก
 */
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`เกิดข้อผิดพลาดในการบันทึกข้อมูล [${key}]:`, error);
  }
}

/**
 * สร้าง ID ใหม่สำหรับข้อมูลแต่ละประเภท
 * @param {string} prefix - คำนำหน้า (เช่น 'cat', 'ing', 'recipe')
 * @returns {string} ID ที่ไม่ซ้ำกัน
 */
function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
}

// ---------- ประเภทวัตถุดิบเริ่มต้น ----------
const defaultIngredientCategories = [
  { id: 'ingcat-main', name: 'วัตถุดิบหลัก', description: 'วัตถุดิบหลักที่เป็นหัวใจของเมนู เช่น กาแฟ ชา โกโก้' },
  { id: 'ingcat-milk', name: 'วัตถุดิบนม', description: 'นมสด นมข้นหวาน ครีมเทียม หรือนมทางเลือก' },
  { id: 'ingcat-supplement', name: 'วัตถุดิบเสริม', description: 'วัตถุดิบเพิ่มเติม เช่น น้ำเชื่อม ซอส ท็อปปิ้ง ผลไม้' }
];

// ==============================================
// AppProvider — Component หลักที่ครอบแอปทั้งหมด
// ==============================================
export function AppProvider({ children }) {
  // ---------- ตรวจสอบว่าเป็นการเปิดครั้งแรกหรือไม่ ----------
  const isFirstTime = !localStorage.getItem(STORAGE_KEYS.INITIALIZED);

  // ---------- State สำหรับข้อมูลแต่ละประเภท ----------
  const [categories, setCategories] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CATEGORIES, isFirstTime ? defaultCategories : [])
  );

  const [ingredients, setIngredients] = useState(() =>
    loadFromStorage(STORAGE_KEYS.INGREDIENTS, isFirstTime ? defaultIngredients : [])
  );

  const [mixedIngredients, setMixedIngredients] = useState(() =>
    loadFromStorage(STORAGE_KEYS.MIXED_INGREDIENTS, isFirstTime ? defaultMixedIngredients : [])
  );

  const [recipes, setRecipes] = useState(() =>
    loadFromStorage(STORAGE_KEYS.RECIPES, isFirstTime ? defaultRecipes : [])
  );

  const [calculations, setCalculations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CALCULATIONS, isFirstTime ? defaultCalculations : [])
  );

  // ---------- State สำหรับประเภทวัตถุดิบ ----------
  const [ingredientCategories, setIngredientCategories] = useState(() =>
    loadFromStorage(STORAGE_KEYS.INGREDIENT_CATEGORIES, defaultIngredientCategories)
  );

  // ---------- Transient State: ผลการคำนวณที่กำลังแก้ไข ----------
  const [editingCalculation, setEditingCalculation] = useState(null);

  // ---------- บันทึกสถานะ "เคยเปิดแล้ว" ----------
  useEffect(() => {
    if (isFirstTime) {
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }
  }, [isFirstTime]);

  // ---------- บันทึกข้อมูลลง localStorage ทุกครั้งที่ state เปลี่ยน ----------
  useEffect(() => { saveToStorage(STORAGE_KEYS.CATEGORIES, categories); }, [categories]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.INGREDIENTS, ingredients); }, [ingredients]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.MIXED_INGREDIENTS, mixedIngredients); }, [mixedIngredients]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.RECIPES, recipes); }, [recipes]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.CALCULATIONS, calculations); }, [calculations]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.INGREDIENT_CATEGORIES, ingredientCategories); }, [ingredientCategories]);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับ "ประเภทเมนู" (Categories)
  // ==============================================

  /** เพิ่มประเภทเมนูใหม่ */
  const addCategory = useCallback((category) => {
    const newCategory = { ...category, id: generateId('cat') };
    setCategories(prev => [...prev, newCategory]);
    return newCategory;
  }, []);

  /** แก้ไขประเภทเมนู */
  const updateCategory = useCallback((id, updates) => {
    setCategories(prev => prev.map(cat => cat.id === id ? { ...cat, ...updates } : cat));
  }, []);

  /** ลบประเภทเมนู */
  const deleteCategory = useCallback((id) => {
    setCategories(prev => prev.filter(cat => cat.id !== id));
  }, []);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับ "ประเภทวัตถุดิบ" (Ingredient Categories)
  // ==============================================

  /** เพิ่มประเภทวัตถุดิบใหม่ */
  const addIngredientCategory = useCallback((category) => {
    const newCategory = { ...category, id: generateId('ingcat') };
    setIngredientCategories(prev => [...prev, newCategory]);
    return newCategory;
  }, []);

  /** แก้ไขประเภทวัตถุดิบ */
  const updateIngredientCategory = useCallback((id, updates) => {
    setIngredientCategories(prev => prev.map(cat => cat.id === id ? { ...cat, ...updates } : cat));
  }, []);

  /** ลบประเภทวัตถุดิบ */
  const deleteIngredientCategory = useCallback((id) => {
    setIngredientCategories(prev => prev.filter(cat => cat.id !== id));
  }, []);

  /** ค้นหาชื่อประเภทวัตถุดิบจาก ID */
  const getIngredientCategoryName = useCallback((categoryId) => {
    const category = ingredientCategories.find(cat => cat.id === categoryId);
    if (category) return category.name;
    
    // Fallback สำหรับข้อมูลเก่า
    if (categoryId === 'main') return '☕ วัตถุดิบหลัก';
    if (categoryId === 'milk') return '🥛 วัตถุดิบนม';
    if (categoryId === 'supplement') return '✨ วัตถุดิบเสริม';
    return 'ไม่ระบุ';
  }, [ingredientCategories]);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับ "วัตถุดิบเดี่ยว" (Ingredients)
  // ==============================================

  /** เพิ่มวัตถุดิบเดี่ยว พร้อมคำนวณราคาต่อหน่วยอัตโนมัติ */
  const addIngredient = useCallback((ingredient) => {
    const pricePerUnit = ingredient.purchasePrice / ingredient.purchaseQty;
    const newIngredient = {
      ...ingredient,
      id: generateId('ing'),
      type: 'simple',
      pricePerUnit,
    };
    setIngredients(prev => [...prev, newIngredient]);
    return newIngredient;
  }, []);

  /** แก้ไขวัตถุดิบเดี่ยว พร้อมคำนวณราคาต่อหน่วยใหม่ */
  const updateIngredient = useCallback((id, updates) => {
    setIngredients(prev => prev.map(ing => {
      if (ing.id !== id) return ing;
      const updated = { ...ing, ...updates };
      // คำนวณราคาต่อหน่วยใหม่เมื่อมีการเปลี่ยนราคาหรือปริมาณ
      if (updated.purchasePrice && updated.purchaseQty) {
        updated.pricePerUnit = updated.purchasePrice / updated.purchaseQty;
      }
      return updated;
    }));
  }, []);

  /** ลบวัตถุดิบเดี่ยว */
  const deleteIngredient = useCallback((id) => {
    setIngredients(prev => prev.filter(ing => ing.id !== id));
  }, []);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับ "วัตถุดิบผสม" (Mixed Ingredients)
  // ==============================================

  /** เพิ่มวัตถุดิบผสม พร้อมคำนวณต้นทุนรวมและราคาต่อหน่วย */
  const addMixedIngredient = useCallback((mixedIngredient) => {
    const totalCost = mixedIngredient.components.reduce((sum, comp) => sum + comp.cost, 0);
    const pricePerUnit = mixedIngredient.yieldQty > 0 ? totalCost / mixedIngredient.yieldQty : 0;
    const newMixed = {
      ...mixedIngredient,
      id: generateId('mix'),
      type: 'mixed',
      totalCost,
      pricePerUnit,
    };
    setMixedIngredients(prev => [...prev, newMixed]);
    return newMixed;
  }, []);

  /** แก้ไขวัตถุดิบผสม */
  const updateMixedIngredient = useCallback((id, updates) => {
    setMixedIngredients(prev => prev.map(mix => {
      if (mix.id !== id) return mix;
      const updated = { ...mix, ...updates };
      // คำนวณต้นทุนรวมและราคาต่อหน่วยใหม่
      if (updated.components) {
        updated.totalCost = updated.components.reduce((sum, comp) => sum + comp.cost, 0);
        updated.pricePerUnit = updated.yieldQty > 0 ? updated.totalCost / updated.yieldQty : 0;
      }
      return updated;
    }));
  }, []);

  /** ลบวัตถุดิบผสม */
  const deleteMixedIngredient = useCallback((id) => {
    setMixedIngredients(prev => prev.filter(mix => mix.id !== id));
  }, []);

  /**
   * รวมวัตถุดิบทั้งหมด (เดี่ยว + ผสม) เพื่อแสดงในรายการเลือก
   * ใช้เมื่อต้องการแสดงวัตถุดิบทุกชนิดให้เลือกในสูตรอาหาร
   */
  const getAllIngredients = useCallback(() => {
    return [...ingredients, ...mixedIngredients];
  }, [ingredients, mixedIngredients]);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับ "สูตรสินค้า" (Recipes)
  // ==============================================

  /** เพิ่มสูตรสินค้า */
  const addRecipe = useCallback((recipe) => {
    const totalIngredientCost = recipe.ingredients.reduce((sum, item) => sum + item.totalCost, 0);
    const newRecipe = {
      ...recipe,
      id: generateId('recipe'),
      totalIngredientCost,
    };
    setRecipes(prev => [...prev, newRecipe]);
    return newRecipe;
  }, []);

  /** แก้ไขสูตรสินค้า */
  const updateRecipe = useCallback((id, updates) => {
    setRecipes(prev => prev.map(recipe => {
      if (recipe.id !== id) return recipe;
      const updated = { ...recipe, ...updates };
      // คำนวณต้นทุนวัตถุดิบรวมใหม่
      if (updated.ingredients) {
        updated.totalIngredientCost = updated.ingredients.reduce((sum, item) => sum + item.totalCost, 0);
      }
      return updated;
    }));
  }, []);

  /** ลบสูตรสินค้า */
  const deleteRecipe = useCallback((id) => {
    setRecipes(prev => prev.filter(recipe => recipe.id !== id));
  }, []);

  // ==============================================
  // ฟังก์ชัน CRUD สำหรับ "ผลการคำนวณ" (Calculations)
  // ==============================================

  /** บันทึกผลการคำนวณต้นทุนใหม่ */
  const addCalculation = useCallback((calculation) => {
    const newCalc = {
      ...calculation,
      id: generateId('calc'),
      calculatedAt: new Date().toISOString(),
    };
    setCalculations(prev => [...prev, newCalc]);
    return newCalc;
  }, []);

  /** ลบผลการคำนวณ */
  const deleteCalculation = useCallback((id) => {
    setCalculations(prev => prev.filter(calc => calc.id !== id));
  }, []);

  /** อัปเดตผลการคำนวณต้นทุนที่มีอยู่ */
  const updateCalculation = useCallback((id, updates) => {
    setCalculations(prev =>
      prev.map(calc => (calc.id === id ? { ...calc, ...updates, calculatedAt: new Date().toISOString() } : calc))
    );
  }, []);

  // ==============================================
  // ฟังก์ชันค้นหาข้อมูลช่วยเหลือ (Helper Functions)
  // ==============================================

  /** ค้นหาชื่อประเภทเมนูจาก ID */
  const getCategoryName = useCallback((categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'ไม่ระบุ';
  }, [categories]);

  /** ค้นหาวัตถุดิบจาก ID (ทั้งเดี่ยวและผสม) */
  const getIngredientById = useCallback((id) => {
    return ingredients.find(ing => ing.id === id) || mixedIngredients.find(mix => mix.id === id);
  }, [ingredients, mixedIngredients]);

  /** ค้นหาสูตรสินค้าจาก ID */
  const getRecipeById = useCallback((id) => {
    return recipes.find(recipe => recipe.id === id);
  }, [recipes]);

  // ---------- รวมข้อมูลทั้งหมดเป็น value ของ Context ----------
  const contextValue = {
    // ข้อมูล
    categories,
    ingredients,
    mixedIngredients,
    recipes,
    calculations,
    ingredientCategories,

    // CRUD ประเภทเมนู
    addCategory,
    updateCategory,
    deleteCategory,

    // CRUD ประเภทวัตถุดิบ
    addIngredientCategory,
    updateIngredientCategory,
    deleteIngredientCategory,
    getIngredientCategoryName,

    // CRUD วัตถุดิบเดี่ยว
    addIngredient,
    updateIngredient,
    deleteIngredient,

    // CRUD วัตถุดิบผสม
    addMixedIngredient,
    updateMixedIngredient,
    deleteMixedIngredient,

    // CRUD สูตร
    addRecipe,
    updateRecipe,
    deleteRecipe,

    // CRUD ผลการคำนวณ
    addCalculation,
    updateCalculation,
    deleteCalculation,
    editingCalculation,
    setEditingCalculation,

    // Helper functions
    getAllIngredients,
    getCategoryName,
    getIngredientById,
    getRecipeById,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

// ==============================================
// Custom Hook สำหรับใช้งาน Context ใน Component อื่น ๆ
// ตัวอย่าง: const { categories, addCategory } = useAppContext();
// ==============================================
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext ต้องใช้ภายใน <AppProvider> เท่านั้น');
  }
  return context;
}

export default AppContext;
