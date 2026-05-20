require('dotenv').config();
const { sequelize } = require('../config/database');
const { User, Barber, Service, Appointment } = require('../models');

const seed = async () => {
  try {
    console.log('🌱 Iniciando seeder...');

    // Sincronizar tablas
    await sequelize.sync({ force: true });
    console.log('✅ Tablas creadas.');

    // ── Usuarios ────────────────────────────────────────────
    const admin = await User.create({
      nombre: 'Administrador BarberKing',
      email: 'admin@barberking.com',
      password: 'admin123',
      telefono: '3001000001',
      rol: 'admin',
    });

    const barbero1User = await User.create({
      nombre: 'Carlos Mendoza',
      email: 'carlos@barberking.com',
      password: 'barbero123',
      telefono: '3001000002',
      rol: 'barbero',
    });

    const barbero2User = await User.create({
      nombre: 'Luis Herrera',
      email: 'luis@barberking.com',
      password: 'barbero123',
      telefono: '3001000003',
      rol: 'barbero',
    });

    const cliente1 = await User.create({
      nombre: 'Andrés Torres',
      email: 'andres@email.com',
      password: 'cliente123',
      telefono: '3101000001',
      rol: 'cliente',
    });

    const cliente2 = await User.create({
      nombre: 'Mario García',
      email: 'mario@email.com',
      password: 'cliente123',
      telefono: '3101000002',
      rol: 'cliente',
    });

    console.log('✅ Usuarios creados.');

    // ── Perfiles de barbero ──────────────────────────────────
    const barber1 = await Barber.create({
      userId: barbero1User.id,
      especialidad: 'Fade, Cortes modernos, Diseño de barba',
      descripcion: 'Especialista en técnicas de degradado con 8 años de experiencia.',
      horarioInicio: '08:00',
      horarioFin: '17:00',
      diasLaborales: '1,2,3,4,5,6',
    });

    const barber2 = await Barber.create({
      userId: barbero2User.id,
      especialidad: 'Cortes clásicos, Afeitado tradicional',
      descripcion: 'Maestro barbero con técnica clásica y navaja.',
      horarioInicio: '10:00',
      horarioFin: '19:00',
      diasLaborales: '2,3,4,5,6',
    });

    console.log('✅ Perfiles de barbero creados.');

    // ── Servicios ────────────────────────────────────────────
    const servicios = await Service.bulkCreate([
      { nombre: 'Corte Clásico',         descripcion: 'Corte tradicional con tijera y máquina', duracionMin: 30, precio: 20000, categoria: 'corte' },
      { nombre: 'Corte Fade',            descripcion: 'Degradado moderno con acabado perfecto',  duracionMin: 45, precio: 28000, categoria: 'corte' },
      { nombre: 'Arreglo de Barba',      descripcion: 'Perfilado y diseño de barba',             duracionMin: 20, precio: 15000, categoria: 'barba' },
      { nombre: 'Afeitado Tradicional',  descripcion: 'Afeitado completo con navaja y toalla',   duracionMin: 30, precio: 18000, categoria: 'barba' },
      { nombre: 'Combo Corte + Barba',   descripcion: 'Corte clásico más arreglo de barba',      duracionMin: 60, precio: 32000, categoria: 'combo' },
      { nombre: 'Tinte de Cabello',      descripcion: 'Coloración completa con productos premium', duracionMin: 90, precio: 55000, categoria: 'tratamiento' },
      { nombre: 'Tratamiento Capilar',   descripcion: 'Hidratación y nutrición profunda',         duracionMin: 45, precio: 40000, categoria: 'tratamiento' },
    ]);

    console.log('✅ Servicios creados.');

    // ── Citas de ejemplo ─────────────────────────────────────
    const hoy = new Date().toISOString().split('T')[0];
    const manana = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    await Appointment.bulkCreate([
      { clienteId: cliente1.id, barberoId: barber1.id, servicioId: servicios[0].id, fecha: hoy,    horaInicio: '09:00', horaFin: '09:30', estado: 'confirmada', precioFinal: 20000 },
      { clienteId: cliente2.id, barberoId: barber1.id, servicioId: servicios[1].id, fecha: hoy,    horaInicio: '10:00', horaFin: '10:45', estado: 'pendiente',  precioFinal: 28000 },
      { clienteId: cliente1.id, barberoId: barber2.id, servicioId: servicios[4].id, fecha: manana, horaInicio: '11:00', horaFin: '12:00', estado: 'pendiente',  precioFinal: 32000 },
      { clienteId: cliente2.id, barberoId: barber2.id, servicioId: servicios[3].id, fecha: manana, horaInicio: '14:00', horaFin: '14:30', estado: 'pendiente',  precioFinal: 18000 },
    ]);

    console.log('✅ Citas de ejemplo creadas.');

    console.log('\n🎉 Seeder completado exitosamente!');
    console.log('──────────────────────────────────────');
    console.log('📧 Credenciales de acceso:');
    console.log('  Admin:   admin@barberking.com   / admin123');
    console.log('  Barbero: carlos@barberking.com  / barbero123');
    console.log('  Cliente: andres@email.com        / cliente123');
    console.log('──────────────────────────────────────');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error en seeder:', error);
    process.exit(1);
  }
};

seed();
