// ============================================================
// DATABASE SEED
// Super Admin + Default Modules + Default Roles yaratiladi
// ============================================================

import { PrismaClient, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ============================================================
// DEFAULT MODULES
// Kelajakda yangi modul qo'shish uchun shu yerga qo'shiladi
// ============================================================
const DEFAULT_MODULES = [
  { key: 'dashboard',    name: 'Dashboard',    icon: 'LayoutDashboard', order: 1 },
  { key: 'customers',    name: 'Mijozlar',     icon: 'Users',           order: 2 },
  { key: 'deals',        name: 'Bitimlar',     icon: 'TrendingUp',      order: 3 },
  { key: 'tasks',        name: 'Vazifalar',    icon: 'CheckSquare',     order: 4 },
  { key: 'meetings',     name: 'Uchrashuvlar', icon: 'Calendar',        order: 5 },
  { key: 'reports',      name: 'Hisobotlar',   icon: 'BarChart2',       order: 6 },
  { key: 'files',        name: 'Fayllar',      icon: 'Folder',          order: 7 },
  { key: 'activity_log', name: 'Faoliyat',     icon: 'Activity',        order: 8 },
  { key: 'admin',        name: 'Admin Panel',  icon: 'Shield',          order: 9 },
  { key: 'settings',     name: 'Sozlamalar',   icon: 'Settings',        order: 10 },
];

async function seedModules() {
  console.log('📦 Modullar yaratilmoqda...');

  for (const mod of DEFAULT_MODULES) {
    await prisma.module.upsert({
      where: { key: mod.key },
      update: { name: mod.name, icon: mod.icon, order: mod.order },
      create: { ...mod, isActive: true },
    });
  }

  console.log(`✅ ${DEFAULT_MODULES.length} ta modul yaratildi`);
}

async function seedSuperAdminRole() {
  console.log('🔐 Super Admin roli yaratilmoqda...');

  const superAdminRole = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: {},
    create: {
      name: 'Super Admin',
      description: 'Tizimning to\'liq boshqaruvchisi',
      isSystem: true,
    },
  });

  // Super Admin barcha modullarga to'liq kirish huquqiga ega
  const allModules = await prisma.module.findMany();

  for (const module of allModules) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_moduleId: {
          roleId: superAdminRole.id,
          moduleId: module.id,
        },
      },
      update: {
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
      },
      create: {
        roleId: superAdminRole.id,
        moduleId: module.id,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
      },
    });
  }

  console.log('✅ Super Admin roli va permissionlari yaratildi');
  return superAdminRole;
}

async function seedSuperAdminUser(superAdminRoleId: string) {
  console.log('👤 Super Admin foydalanuvchisi yaratilmoqda...');

  const username = process.env.SUPER_ADMIN_USERNAME ?? 'admin';
  const password = process.env.SUPER_ADMIN_PASSWORD ?? 'Admin@123456';

  if (password.length < 8) {
    throw new Error('SUPER_ADMIN_PASSWORD kamida 8 belgi bo\'lishi kerak');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const superAdmin = await prisma.user.upsert({
    where: { username },
    update: {
      passwordHash,
      fullName: process.env.SUPER_ADMIN_FULLNAME ?? 'Super Administrator',
      status: UserStatus.ACTIVE,
      isSuperAdmin: true,
    },
    create: {
      username,
      passwordHash,
      fullName: process.env.SUPER_ADMIN_FULLNAME ?? 'Super Administrator',
      department: 'Administration',
      status: UserStatus.ACTIVE,
      isSuperAdmin: true,
    },
  });

  // Rol biriktirish
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: superAdmin.id,
        roleId: superAdminRoleId,
      },
    },
    update: {},
    create: {
      userId: superAdmin.id,
      roleId: superAdminRoleId,
    },
  });

  console.log(`✅ Super Admin yaratildi: ${username}`);
  return superAdmin;
}

async function seedDefaultRoles() {
  console.log('👥 Default rollar yaratilmoqda...');

  const allModules = await prisma.module.findMany();

  const getModuleId = (key: string) => allModules.find((m) => m.key === key)?.id;

  // Rollar va ularning ruxsatlari
  const roles = [
    {
      name: 'Sales Manager',
      description: 'Savdo bo\'limi xodimi — mijozlar va bitimlarni boshqaradi',
      permissions: [
        { key: 'dashboard',  canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'customers',  canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'deals',      canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'tasks',      canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'meetings',   canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'reports',    canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'files',      canView: true,  canCreate: true,  canEdit: false, canDelete: false },
      ],
    },
    {
      name: 'Marketing Manager',
      description: 'Marketing bo\'limi — mijozlar va hisobotlarni ko\'radi',
      permissions: [
        { key: 'dashboard',  canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'customers',  canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'tasks',      canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'meetings',   canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'reports',    canView: true,  canCreate: false, canEdit: false, canDelete: false },
      ],
    },
    {
      name: 'Accountant',
      description: 'Buxgalter — faqat hisobotlarni ko\'radi',
      permissions: [
        { key: 'dashboard',  canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'reports',    canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'deals',      canView: true,  canCreate: false, canEdit: false, canDelete: false },
      ],
    },
    {
      name: 'Support',
      description: 'Qo\'llab-quvvatlash — mijozlar va vazifalarni boshqaradi',
      permissions: [
        { key: 'dashboard',  canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'customers',  canView: true,  canCreate: false, canEdit: true,  canDelete: false },
        { key: 'tasks',      canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'meetings',   canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'files',      canView: true,  canCreate: true,  canEdit: false, canDelete: false },
      ],
    },
    {
      name: 'Xodim',
      description: 'Oddiy xodim — asosiy funksiyalarga kirish',
      permissions: [
        { key: 'dashboard',  canView: true,  canCreate: false, canEdit: false, canDelete: false },
        { key: 'customers',  canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'deals',      canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'tasks',      canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
        { key: 'meetings',   canView: true,  canCreate: true,  canEdit: true,  canDelete: false },
      ],
    },
  ];

  for (const roleData of roles) {
    const role = await prisma.role.upsert({
      where: { name: roleData.name },
      update: { description: roleData.description },
      create: { name: roleData.name, description: roleData.description, isSystem: false },
    });

    for (const perm of roleData.permissions) {
      const moduleId = getModuleId(perm.key);
      if (!moduleId) continue;

      await prisma.rolePermission.upsert({
        where: { roleId_moduleId: { roleId: role.id, moduleId } },
        update: {
          canView: perm.canView,
          canCreate: perm.canCreate,
          canEdit: perm.canEdit,
          canDelete: perm.canDelete,
        },
        create: {
          roleId: role.id,
          moduleId,
          canView: perm.canView,
          canCreate: perm.canCreate,
          canEdit: perm.canEdit,
          canDelete: perm.canDelete,
        },
      });
    }

    console.log(`  ✅ ${roleData.name} roli yaratildi`);
  }
}

async function main() {
  console.log('\n🚀 CRM Database Seed boshlandi...\n');

  await seedModules();
  const superAdminRole = await seedSuperAdminRole();
  await seedSuperAdminUser(superAdminRole.id);
  await seedDefaultRoles();

  console.log('\n✅ Seed muvaffaqiyatli tugadi!\n');
}

main()
  .catch((error) => {
    console.error('❌ Seed xatosi:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
