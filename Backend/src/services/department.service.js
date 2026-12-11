import mongoose from 'mongoose';

import Department from '../models/Department.model.js';
import Employee from '../models/Employee.model.js';
import AppError from '../utils/AppError.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Case-insensitive name check so "HR" and "hr" can't both exist
const ensureNameAvailable = async (name, excludeId) => {
  const query = { name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } };
  if (excludeId) query._id = { $ne: excludeId };
  if (await Department.exists(query)) {
    throw new AppError('A department with this name already exists', 409);
  }
};

const getAllDepartments = async ({ includeInactive = false } = {}) => {
  return Department.aggregate([
    { $match: includeInactive ? {} : { isActive: true } },
    { $lookup: { from: 'employees', localField: '_id', foreignField: 'department', as: 'employees' } },
    {
      $project: {
        name: 1,
        description: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
        employeeCount: { $size: '$employees' }
      }
    },
    { $sort: { name: 1 } }
  ]);
};

const getDepartmentById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid department id', 400);
  }
  const department = await Department.findById(id).lean();
  if (!department) return null;

  department.employeeCount = await Employee.countDocuments({ department: id });
  return department;
};

const createDepartment = async ({ name, description }) => {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName) {
    throw new AppError('Department name is required', 400);
  }
  await ensureNameAvailable(trimmedName);

  return Department.create({ name: trimmedName, description });
};

const updateDepartment = async (id, { name, description, isActive }) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid department id', 400);
  }

  const update = {};
  if (name !== undefined) {
    const trimmedName = String(name).trim();
    if (!trimmedName) {
      throw new AppError('Department name cannot be empty', 400);
    }
    await ensureNameAvailable(trimmedName, id);
    update.name = trimmedName;
  }
  if (description !== undefined) update.description = description;
  if (isActive !== undefined) {
    if (typeof isActive !== 'boolean') {
      throw new AppError('isActive must be true or false', 400);
    }
    update.isActive = isActive;
  }

  return Department.findByIdAndUpdate(id, update, { new: true, runValidators: true });
};

const deleteDepartment = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid department id', 400);
  }

  const employeeCount = await Employee.countDocuments({ department: id });
  if (employeeCount > 0) {
    throw new AppError(
      `Cannot delete: ${employeeCount} employee(s) are in this department. Move them or deactivate the department instead.`,
      409
    );
  }

  return Department.findByIdAndDelete(id);
};

export {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};
