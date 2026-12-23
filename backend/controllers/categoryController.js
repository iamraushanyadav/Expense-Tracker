import Category from '../models/Category.js';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import { ah, escapeRegex } from '../utils/helpers.js';

export const getCategories = ah(async (req, res) => {
  const categories = await Category.find({ user: req.user._id }).sort({ name: 1 });
  res.json({ success: true, data: categories });
});

export const createCategory = ah(async (req, res) => {
  const { name, icon, color } = req.body;
  const trimmed = name?.trim();
  if (!trimmed) return res.status(400).json({ success: false, message: 'Please provide a category name' });

  const exists = await Category.findOne({ user: req.user._id, name: { $regex: `^${escapeRegex(trimmed)}$`, $options: 'i' } });
  if (exists) return res.status(400).json({ success: false, message: 'A category with this name already exists' });

  const category = await Category.create({ user: req.user._id, name: trimmed, icon: icon || 'tag', color: color || '#6366f1', isDefault: false });
  res.status(201).json({ success: true, message: 'Category created successfully', data: category });
});

export const updateCategory = ah(async (req, res) => {
  const { name, icon, color } = req.body;
  const category = await Category.findOne({ _id: req.params.id, user: req.user._id });
  if (!category) return res.status(404).json({ success: false, message: 'Category not found or unauthorized' });

  const trimmed = name?.trim();
  if (trimmed && trimmed !== category.name) {
    const duplicate = await Category.findOne({
      user: req.user._id,
      _id: { $ne: category._id },
      name: { $regex: `^${escapeRegex(trimmed)}$`, $options: 'i' },
    });
    if (duplicate) return res.status(400).json({ success: false, message: 'Another category with this name already exists' });

    const oldName = category.name;
    category.name = trimmed;
    await Promise.all([
      Expense.updateMany({ user: req.user._id, category: oldName }, { category: trimmed }),
      Budget.updateMany({ user: req.user._id, category: oldName }, { category: trimmed }),
    ]);
  }

  if (icon !== undefined) category.icon = icon;
  if (color !== undefined) category.color = color;

  res.json({ success: true, message: 'Category updated successfully', data: await category.save() });
});

export const deleteCategory = ah(async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, user: req.user._id });
  if (!category) return res.status(404).json({ success: false, message: 'Category not found or unauthorized' });

  const [expenseCount, budgetCount] = await Promise.all([
    Expense.countDocuments({ user: req.user._id, category: category.name }),
    Budget.countDocuments({ user: req.user._id, category: category.name }),
  ]);

  if (expenseCount || budgetCount) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete '${category.name}' category because it is currently linked to ${expenseCount} expense(s) and ${budgetCount} budget(s). Please reassign or remove those records first.`,
    });
  }

  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted successfully', data: { id: req.params.id } });
});
