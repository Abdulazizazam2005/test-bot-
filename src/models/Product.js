const prisma = require('../database/connection');

function findAll() {
  return prisma.product.findMany({ orderBy: { id: 'asc' } });
}

function findByIds(ids) {
  return prisma.product.findMany({ where: { id: { in: ids } } });
}

function findById(id) {
  return prisma.product.findUnique({ where: { id } });
}

function create(data) {
  return prisma.product.create({ data });
}

function update(id, data) {
  return prisma.product.update({ where: { id }, data });
}

function remove(id) {
  return prisma.product.delete({ where: { id } });
}

module.exports = { findAll, findByIds, findById, create, update, remove };
