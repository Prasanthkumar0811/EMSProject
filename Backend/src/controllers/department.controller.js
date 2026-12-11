import {
  createDepartment,
  deleteDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment
} from '../services/department.service.js';

const notFound = (res) =>
  res.status(404).json({ success: false, message: 'Department not found' });

const getDepartments = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const departments = await getAllDepartments({ includeInactive });

    res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (error) {
    next(error);
  }
};

const getDepartment = async (req, res, next) => {
  try {
    const department = await getDepartmentById(req.params.id);
    if (!department) return notFound(res);

    res.status(200).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};

const addDepartment = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const department = await createDepartment({ name, description });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

const editDepartment = async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;
    const department = await updateDepartment(req.params.id, { name, description, isActive });
    if (!department) return notFound(res);

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

const removeDepartment = async (req, res, next) => {
  try {
    const department = await deleteDepartment(req.params.id);
    if (!department) return notFound(res);

    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export { getDepartments, getDepartment, addDepartment, editDepartment, removeDepartment };
