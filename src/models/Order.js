const prisma = require('../database/connection');

function create(data) {
  return prisma.order.create({ data });
}

function findByUser(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

function findAll({ status } = {}) {
  return prisma.order.findMany({
    where: status ? { status } : undefined,
    include: { user: true },
    orderBy: { createdAt: 'desc' },
    take: 500,
  });
}

function updateStatus(id, status) {
  return prisma.order.update({ where: { id }, data: { status }, include: { user: true } });
}

function remove(id) {
  return prisma.order.delete({ where: { id } });
}

module.exports = { create, findByUser, findAll, updateStatus, remove };
