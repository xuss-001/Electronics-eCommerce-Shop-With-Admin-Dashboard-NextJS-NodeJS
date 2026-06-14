const prisma = require("../utills/db");
const bcrypt = require("bcryptjs");
const { asyncHandler, AppError } = require("../utills/errorHandler");

function excludePassword(user) {
  if (!user) return user;
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

function isAdmin(user) {
  return user?.role === "admin";
}

function canAccessUser(requestUser, targetUserId) {
  if (!requestUser) return false;
  if (isAdmin(requestUser)) return true;
  return requestUser.id === targetUserId;
}

const getAllUsers = asyncHandler(async (request, response) => {
  const users = await prisma.user.findMany({});
  const usersWithoutPasswords = users.map(user => excludePassword(user));
  return response.json(usersWithoutPasswords);
});

const createUser = asyncHandler(async (request, response) => {
  const { email, password, role } = request.body;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError("Invalid email format", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }

  let userRole = "user";
  if (role) {
    if (!isAdmin(request.user)) {
      throw new AppError("Only admins can set user role", 403);
    }
    if (!["user", "admin", "merchant"].includes(role)) {
      throw new AppError("Invalid role value", 400);
    }
    userRole = role;
  }

  const hashedPassword = await bcrypt.hash(password, 14);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: userRole,
    },
  });
  return response.status(201).json(excludePassword(user));
});

const updateUser = asyncHandler(async (request, response) => {
  const { id } = request.params;
  const { email, password, role } = request.body;

  if (!id) {
    throw new AppError("User ID is required", 400);
  }

  if (!canAccessUser(request.user, id)) {
    throw new AppError("You do not have permission to update this user", 403);
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: id },
  });

  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  const updateData = {};
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError("Invalid email format", 400);
    }
    updateData.email = email;
  }
  if (password) {
    if (password.length < 8) {
      throw new AppError("Password must be at least 8 characters long", 400);
    }
    updateData.password = await bcrypt.hash(password, 14);
  }
  if (role !== undefined) {
    if (!isAdmin(request.user)) {
      throw new AppError("Only admins can change user role", 403);
    }
    if (!["user", "admin", "merchant"].includes(role)) {
      throw new AppError("Invalid role value", 400);
    }
    updateData.role = role;
  }

  const updatedUser = await prisma.user.update({
    where: { id: existingUser.id },
    data: updateData,
  });

  return response.status(200).json(excludePassword(updatedUser));
});

const deleteUser = asyncHandler(async (request, response) => {
  const { id } = request.params;

  if (!id) {
    throw new AppError("User ID is required", 400);
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: id },
  });

  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  await prisma.user.delete({
    where: { id: id },
  });
  return response.status(204).send();
});

const getUser = asyncHandler(async (request, response) => {
  const { id } = request.params;

  if (!id) {
    throw new AppError("User ID is required", 400);
  }

  if (!canAccessUser(request.user, id)) {
    throw new AppError("You do not have permission to view this user", 403);
  }

  const user = await prisma.user.findUnique({
    where: { id: id },
  });
  
  if (!user) {
    throw new AppError("User not found", 404);
  }
  
  return response.status(200).json(excludePassword(user));
});

const getUserByEmail = asyncHandler(async (request, response) => {
  const { email } = request.params;

  if (!email) {
    throw new AppError("Email is required", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email: email },
  });
  
  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!canAccessUser(request.user, user.id)) {
    throw new AppError("You do not have permission to view this user", 403);
  }
  
  return response.status(200).json(excludePassword(user));
});

module.exports = {
  createUser,
  updateUser,
  deleteUser,
  getUser,
  getAllUsers,
  getUserByEmail,
};
