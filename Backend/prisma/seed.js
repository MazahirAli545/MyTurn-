// MyTurn development seed - minimal data to make the patient flow usable in dev.
// Idempotent (upserts keyed by unique fields), so it can run repeatedly.
// Run: npm run seed   (requires DATABASE_URL and an applied migration)

const { randomBytes, scryptSync } = require('crypto');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Mirrors the backend PasswordService format ("scrypt$<saltHex>$<hashHex>") so
// the seeded temporary password verifies through the password-login endpoint.
// Uses only the Node crypto scrypt primitive - no external hashing dependency.
function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
}

async function main() {
  const hospital = await prisma.hospital.upsert({
    where: { name: 'Marina Clinic' },
    update: {},
    create: { name: 'Marina Clinic', location: 'Downtown', timezone: 'Asia/Dubai', isOpen: true },
  });

  const department = await prisma.department.upsert({
    where: { hospitalId_name: { hospitalId: hospital.id, name: 'General Medicine' } },
    update: {},
    create: { hospitalId: hospital.id, name: 'General Medicine' },
  });

  const providerUser = await prisma.user.upsert({
    where: { phone: '+971500000001' },
    update: {},
    create: { role: 'staff', phone: '+971500000001', displayName: 'Dr. Rao', hospitalId: hospital.id },
  });

  await prisma.doctor.upsert({
    where: { userId: providerUser.id },
    update: {},
    create: {
      userId: providerUser.id,
      hospitalId: hospital.id,
      departmentId: department.id,
      displayName: 'Dr. Rao',
      specialty: 'General Medicine',
      availability: 'active',
      avgConsultSeconds: 480,
    },
  });

  const patientUser = await prisma.user.upsert({
    where: { phone: '+971500000002' },
    update: {},
    create: { role: 'patient', phone: '+971500000002', displayName: 'Demo Patient' },
  });

  await prisma.patient.upsert({
    where: { userId_hospitalId: { userId: patientUser.id, hospitalId: hospital.id } },
    update: {},
    create: {
      userId: patientUser.id,
      hospitalId: hospital.id,
      displayName: 'Demo Patient',
      contactPhone: '+971500000002',
    },
  });

  // Admin account for the Admin Panel. Logs in through the existing passwordless
  // OTP flow (dev: OTP is logged server-side); role=admin unlocks the admin API.
  await prisma.user.upsert({
    where: { email: 'admin@myturn.app' },
    update: { passwordHash: hashPassword('AdminPass123!'), mustChangePassword: false },
    create: {
      role: 'admin',
      email: 'admin@myturn.app',
      displayName: 'MyTurn Admin',
      passwordHash: hashPassword('AdminPass123!'),
      mustChangePassword: false,
    },
  });

  // Demo hospital manager for Marina Clinic. Unlike the passwordless OTP flow,
  // this account carries a scrypt-hashed temporary password and is flagged to
  // force a password change on first sign-in.
  await prisma.user.upsert({
    where: { email: 'manager@marina.example' },
    update: {},
    create: {
      role: 'hospital_manager',
      email: 'manager@marina.example',
      displayName: 'Marina Clinic Manager',
      hospitalId: hospital.id,
      passwordHash: hashPassword('ChangeMe123!'),
      mustChangePassword: true,
    },
  });

  process.stdout.write(
    'Seed complete: 1 clinic, 1 department, 1 active doctor, 1 demo patient (+971500000002), 1 admin (admin@myturn.app), 1 hospital manager (manager@marina.example).\n',
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
