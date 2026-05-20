const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { User, Barber } = require('../models');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });
};

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Datos inválidos', errors: errors.array() });
    }

    const { nombre, email, password, telefono, rol } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'El email ya está registrado.' });
    }

    const user = await User.create({ nombre, email, password, telefono, rol: rol || 'cliente' });

    // Si se registra como barbero, crear perfil automáticamente
    if (user.rol === 'barbero') {
      await Barber.create({ userId: user.id });
    }

    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente.',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Datos inválidos', errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || !user.activo) {
      return res.status(401).json({ success: false, message: 'Credenciales incorrectas.' });
    }

    const isValid = await user.validatePassword(password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Credenciales incorrectas.' });
    }

    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'Sesión iniciada correctamente.',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  let userData = req.user.toJSON ? req.user.toJSON() : req.user;
  
  if (req.user.rol === 'barbero') {
    const barber = await Barber.findOne({ where: { userId: req.user.id } });
    userData.perfilBarbero = barber;
  }

  res.json({ success: true, data: { user: userData } });
};

/**
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { nombre, telefono } = req.body;
    await req.user.update({ nombre, telefono });
    res.json({ success: true, message: 'Perfil actualizado.', data: { user: req.user } });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile };
