import mongoose from 'mongoose';

import User from '../models/User.model.js';
import Employee from '../models/Employee.model.js';
import Department from '../models/Department.model.js';
import AppError from '../utils/AppError.js';
import generateInvitationToken from '../utils/invitation.js';
import sendEmail from '../utils/sendEmail.js';
import { invitationEmail } from '../utils/emailTemplates.js';
import { removeUploadedFile } from '../utils/fileHelpers.js';

const ALLOWED_ROLES = ['admin', 'manager', 'employee'];
const SORTABLE_FIELDS = ['name', 'email', 'employeeId', 'designation', 'salary', 'age', 'joiningDate', 'createdAt'];
const MAX_PAGE_SIZE = 100;
// Fields an admin/manager may change through PUT /employees/:id
const UPDATABLE_FIELDS = ['name', 'email', 'phone', 'age', 'department', 'designation', 'salary', 'joiningDate', 'profileImage'];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeEmail = (email) =>
  typeof email === 'string' ? email.toLowerCase().trim() : email;

const ensureDepartmentExists = async (departmentId) => {
  if (!mongoose.isValidObjectId(departmentId)) {
    throw new AppError('Invalid department', 400);
  }
  const department = await Department.findOne({ _id: departmentId, isActive: true });
  if (!department) {
    throw new AppError('Department not found or inactive', 400);
  }
};

const sendInvitation = async ({ email, name, token }) => {
  try {
    await sendEmail({ to: email, ...invitationEmail({ name, token }) });
    return true;
  } catch (error) {
    console.error('Invitation email failed:', error.message);
    return false;
  }
};

const createEmployee = async (employeeData) => {
  const { name, phone, department, designation, salary, age, joiningDate, role = 'employee' } = employeeData;
  const email = normalizeEmail(employeeData.email);

  const missing = ['name', 'email', 'phone', 'department', 'designation']
    .filter((field) => !employeeData[field]);
  if (missing.length) {
    throw new AppError(`Missing required fields: ${missing.join(', ')}`, 400);
  }
  if (!ALLOWED_ROLES.includes(role)) {
    throw new AppError('Invalid user role', 400);
  }

  await ensureDepartmentExists(department);

  if (await User.exists({ email })) {
    throw new AppError('Email already registered', 409);
  }

  const { invitationToken, hashedToken, invitationExpires } = generateInvitationToken();

  const session = await mongoose.startSession();
  let employee;

  try {
    session.startTransaction();

    const [user] = await User.create([{
      name,
      email,
      role,
      invitationToken: hashedToken,
      invitationExpires,
      isInvitationAccepted: false
    }], { session });

    [employee] = await Employee.create([{
      user: user._id,
      employeeId: `EMP-${Date.now()}`,
      name,
      email,
      phone,
      department,
      designation,
      salary,
      age,
      joiningDate,
      profileImage: employeeData.profileImage
    }], { session });

    await session.commitTransaction();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }

  const invitationEmailSent = await sendInvitation({ email, name, token: invitationToken });

  await employee.populate([
    { path: 'department', select: 'name' },
    { path: 'user', select: 'role isActive isInvitationAccepted' }
  ]);

  return { employee, invitationEmailSent };
};

const getAllEmployees = async ({ search, department, status, role, sort, order, page, limit } = {}) => {
  const query = {};

  if (search) {
    const pattern = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    query.$or = [
      { name: pattern },
      { email: pattern },
      { designation: pattern },
      { employeeId: pattern }
    ];
  }

  if (department) {
    if (!mongoose.isValidObjectId(department)) {
      throw new AppError('Invalid department', 400);
    }
    query.department = department;
  }

  // status (active/inactive) and role live on the User document
  const userFilter = {};
  if (status === 'active' || status === 'inactive') {
    userFilter.isActive = status === 'active';
  }
  if (ALLOWED_ROLES.includes(role)) {
    userFilter.role = role;
  }
  if (Object.keys(userFilter).length) {
    query.user = { $in: await User.distinct('_id', userFilter) };
  }

  const sortField = SORTABLE_FIELDS.includes(sort) ? sort : 'createdAt';
  const sortOrder = order === 'asc' ? 1 : -1;

  const currentPage = Math.max(Number.parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(Number.parseInt(limit, 10) || 10, 1), MAX_PAGE_SIZE);

  const [employees, totalEmployees] = await Promise.all([
    Employee.find(query)
      .populate('department', 'name')
      .populate('user', 'role isActive isInvitationAccepted')
      .sort({ [sortField]: sortOrder, _id: 1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize),
    Employee.countDocuments(query)
  ]);

  return {
    employees,
    totalEmployees,
    currentPage,
    pageSize,
    totalPages: Math.ceil(totalEmployees / pageSize)
  };
};

const getEmployeeById = async (employeeId) => {
  return Employee.findById(employeeId)
    .populate('department', 'name')
    .populate('user', 'role isActive isInvitationAccepted');
};

const getMyProfile = async (userId) => {
  return Employee.findOne({ user: userId })
    .populate('department', 'name')
    .populate('user', 'role isActive isInvitationAccepted');
};

// requester = { userId, role } of the logged-in user
const updateEmployee = async (employeeId, data, requester) => {
  const existingEmployee = await Employee.findById(employeeId);
  if (!existingEmployee) {
    return null;
  }

  // Only copy allowed fields; ignore user, employeeId and anything else
  const updateData = {};
  for (const field of UPDATABLE_FIELDS) {
    if (data[field] !== undefined && data[field] !== '') {
      updateData[field] = data[field];
    }
  }
  if (updateData.email) {
    updateData.email = normalizeEmail(updateData.email);
  }
  if (updateData.department) {
    await ensureDepartmentExists(updateData.department);
  }

  // Changes that must also be made on the linked User account
  const userUpdate = {};
  if (updateData.name) userUpdate.name = updateData.name;
  if (updateData.email && updateData.email !== existingEmployee.email) {
    if (await User.exists({ email: updateData.email, _id: { $ne: existingEmployee.user } })) {
      throw new AppError('Email already registered', 409);
    }
    userUpdate.email = updateData.email;
  }
  if (data.role !== undefined && data.role !== '') {
    const linkedUser = await User.findById(existingEmployee.user);

    // Only act when the role actually changes (the form always sends the current role)
    if (linkedUser && linkedUser.role !== data.role) {
      if (requester?.role !== 'admin') {
        throw new AppError('Only an admin can change roles', 403);
      }
      if (!ALLOWED_ROLES.includes(data.role)) {
        throw new AppError('Invalid user role', 400);
      }
      if (String(existingEmployee.user) === String(requester.userId)) {
        throw new AppError('You cannot change your own role', 400);
      }
      userUpdate.role = data.role;
    }
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    if (Object.keys(userUpdate).length) {
      // A role change must end existing sessions, since the token carries the role
      if (userUpdate.role) {
        await User.updateOne(
          { _id: existingEmployee.user },
          { $set: { ...userUpdate, refreshToken: null }, $inc: { tokenVersion: 1 } },
          { session, runValidators: true }
        );
      } else {
        await User.updateOne({ _id: existingEmployee.user }, userUpdate, { session, runValidators: true });
      }
    }

    await Employee.updateOne({ _id: employeeId }, updateData, { session, runValidators: true });

    await session.commitTransaction();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }

  const oldImage = existingEmployee.profileImage;
  if (updateData.profileImage && oldImage && oldImage !== updateData.profileImage) {
    await removeUploadedFile(oldImage);
  }

  return getEmployeeById(employeeId);
};

const deleteEmployee = async (employeeId, requester) => {
  const session = await mongoose.startSession();
  let employee;

  try {
    session.startTransaction();

    employee = await Employee.findById(employeeId).session(session);
    if (!employee) {
      await session.abortTransaction();
      return null;
    }
    if (String(employee.user) === String(requester?.userId)) {
      throw new AppError('You cannot delete your own account', 400);
    }

    await User.findByIdAndDelete(employee.user, { session });
    await Employee.findByIdAndDelete(employeeId, { session });

    await session.commitTransaction();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }

  await removeUploadedFile(employee.profileImage);
  return employee;
};

const updateEmployeeStatus = async (employeeId, isActive, requester) => {
  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be true or false', 400);
  }

  const employee = await Employee.findById(employeeId);
  if (!employee) {
    return null;
  }
  if (String(employee.user) === String(requester?.userId)) {
    throw new AppError('You cannot change your own status', 400);
  }

  const update = isActive
    ? { isActive }
    // Deactivating logs the user out everywhere
    : { $set: { isActive, refreshToken: null }, $inc: { tokenVersion: 1 } };

  const user = await User.findByIdAndUpdate(employee.user, update, { new: true });
  if (!user) {
    throw new AppError('Associated user account not found', 404);
  }

  return { employeeId: employee._id, isActive: user.isActive };
};

const resendInvitation = async (employeeId) => {
  const employee = await Employee.findById(employeeId);
  if (!employee) {
    return null;
  }

  const user = await User.findById(employee.user);
  if (!user) {
    throw new AppError('Associated user account not found', 404);
  }
  if (user.isInvitationAccepted) {
    throw new AppError('This employee has already accepted the invitation', 400);
  }

  const { invitationToken, hashedToken, invitationExpires } = generateInvitationToken();
  user.invitationToken = hashedToken;
  user.invitationExpires = invitationExpires;
  await user.save();

  const invitationEmailSent = await sendInvitation({
    email: user.email,
    name: user.name,
    token: invitationToken
  });

  return { invitationEmailSent };
};

const getDashboardStats = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    statusAndRoles,
    totalDepartments,
    departmentStats,
    newHiresThisMonth,
    pendingInvitations,
    monthlyJoinsRaw,
    recentJoiners
  ] = await Promise.all([
    // Active/inactive and role counts, joined from the User of every employee
    Employee.aggregate([
      { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      {
        $facet: {
          status: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                active: { $sum: { $cond: ['$user.isActive', 1, 0] } }
              }
            }
          ],
          roles: [
            { $group: { _id: '$user.role', count: { $sum: 1 } } },
            { $project: { _id: 0, role: '$_id', count: 1 } }
          ]
        }
      }
    ]),
    Department.countDocuments({ isActive: true }),
    // Every active department, including those with 0 employees
    Department.aggregate([
      { $match: { isActive: true } },
      { $lookup: { from: 'employees', localField: '_id', foreignField: 'department', as: 'employees' } },
      {
        $project: {
          _id: 0,
          departmentId: '$_id',
          departmentName: '$name',
          totalEmployees: { $size: '$employees' }
        }
      },
      { $sort: { totalEmployees: -1, departmentName: 1 } }
    ]),
    Employee.countDocuments({ joiningDate: { $gte: startOfMonth } }),
    User.countDocuments({ isInvitationAccepted: false }),
    Employee.aggregate([
      { $match: { joiningDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$joiningDate' }, month: { $month: '$joiningDate' } },
          count: { $sum: 1 }
        }
      }
    ]),
    Employee.find()
      .sort({ joiningDate: -1 })
      .limit(5)
      .select('name employeeId designation joiningDate profileImage department')
      .populate('department', 'name')
  ]);

  const { status, roles } = statusAndRoles[0];
  const totalEmployees = status[0]?.total ?? 0;
  const activeEmployees = status[0]?.active ?? 0;

  // Fill in months with no joins so the chart always has 6 points
  const monthlyJoins = [];
  for (let i = 0; i < 6; i++) {
    const date = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
    const match = monthlyJoinsRaw.find(
      (m) => m._id.year === date.getFullYear() && m._id.month === date.getMonth() + 1
    );
    monthlyJoins.push({
      month: date.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
      count: match?.count ?? 0
    });
  }

  return {
    totalEmployees,
    activeEmployees,
    inactiveEmployees: totalEmployees - activeEmployees,
    totalDepartments,
    newHiresThisMonth,
    pendingInvitations,
    roleStats: roles,
    departmentStats,
    monthlyJoins,
    recentJoiners
  };
};

export {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  updateEmployee,
  deleteEmployee,
  getDashboardStats,
  updateEmployeeStatus,
  resendInvitation
};
