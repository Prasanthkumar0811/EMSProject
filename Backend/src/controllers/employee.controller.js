import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  resendInvitation,
  updateEmployee,
  updateEmployeeStatus
} from '../services/employee.service.js';
import { removeUploadedFile } from '../utils/fileHelpers.js';

const notFound = (res, message = 'Employee not found') =>
  res.status(404).json({ success: false, message });

const addEmployee = async (req, res, next) => {
  try {
    const result = await createEmployee({
      ...req.body,
      profileImage: req.file ? req.file.filename : null
    });

    res.status(201).json({
      success: true,
      message: result.invitationEmailSent
        ? 'Employee created and invitation email sent'
        : 'Employee created, but invitation email could not be sent',
      data: result.employee,
      invitationEmailSent: result.invitationEmailSent
    });
  } catch (error) {
    // Don't keep the uploaded image if the employee was not created
    await removeUploadedFile(req.file?.filename);
    next(error);
  }
};

const getEmployees = async (req, res, next) => {
  try {
    const { search, department, status, role, sort, order, page, limit } = req.query;
    const result = await getAllEmployees({ search, department, status, role, sort, order, page, limit });

    res.status(200).json({
      success: true,
      count: result.employees.length,
      data: result.employees,
      totalEmployees: result.totalEmployees,
      currentPage: result.currentPage,
      pageSize: result.pageSize,
      totalPages: result.totalPages
    });
  } catch (error) {
    next(error);
  }
};

const getEmployee = async (req, res, next) => {
  try {
    const employee = await getEmployeeById(req.params.id);
    if (!employee) return notFound(res);

    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

const getMyProfileController = async (req, res, next) => {
  try {
    const employee = await getMyProfile(req.user.userId);
    if (!employee) return notFound(res, 'Employee profile not found');

    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

const updateEmployeeController = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.profileImage = req.file.filename;
    }

    const employee = await updateEmployee(req.params.id, updateData, req.user);
    if (!employee) {
      await removeUploadedFile(req.file?.filename);
      return notFound(res);
    }

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: employee
    });
  } catch (error) {
    await removeUploadedFile(req.file?.filename);
    next(error);
  }
};

const removeEmployee = async (req, res, next) => {
  try {
    const employee = await deleteEmployee(req.params.id, req.user);
    if (!employee) return notFound(res);

    res.status(200).json({ success: true, message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const updateEmployeeStatusController = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const result = await updateEmployeeStatus(req.params.id, isActive, req.user);
    if (!result) return notFound(res);

    res.status(200).json({
      success: true,
      message: isActive ? 'Employee activated successfully' : 'Employee deactivated successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const resendInvitationController = async (req, res, next) => {
  try {
    const result = await resendInvitation(req.params.id);
    if (!result) return notFound(res);

    res.status(200).json({
      success: true,
      message: result.invitationEmailSent
        ? 'Invitation email sent'
        : 'Invitation renewed, but the email could not be sent',
      invitationEmailSent: result.invitationEmailSent
    });
  } catch (error) {
    next(error);
  }
};

export {
  addEmployee,
  getEmployees,
  getEmployee,
  getMyProfileController,
  updateEmployeeController,
  removeEmployee,
  updateEmployeeStatusController,
  resendInvitationController
};
