const { parse } = require("csv-parse/sync");

const MAX_CONCURRENT = parseInt(process.env.BULK_UPLOAD_MAX_CONCURRENT, 10) || 5;
const CREATE_MANY_BATCH_SIZE = parseInt(process.env.BULK_UPLOAD_BATCH_SIZE, 10) || 500;

async function promisePool(tasks, concurrency) {
  const results = [];
  const executing = [];
  let index = 0;

  while (index < tasks.length) {
    const task = tasks[index++];
    const p = Promise.resolve().then(() => task());
    results.push(p);

    if (concurrency <= tasks.length) {
      const e = p.then(() => executing.splice(executing.indexOf(e), 1));
      executing.push(e);
      if (executing.length >= concurrency) {
        await Promise.race(executing);
      }
    }
  }

  return Promise.all(results);
}

async function createManyInBatches(tx, model, data, batchSize) {
  for (let i = 0; i < data.length; i += batchSize) {
    const chunk = data.slice(i, i + batchSize);
    await tx[model].createMany({ data: chunk });
  }
}

// Validate a single CSV row according to the Product schema constraints
function validateRow(row) {
  const errs = [];
  const clean = {};

  const title = String(row.title ?? "").trim();
  const slug = String(row.slug ?? "").trim();
  const price = Number(row.price);
  const categoryId = String(row.categoryId ?? "").trim();
  const inStock = Number(row.inStock ?? 0);

  if (!title) errs.push("title is required");
  if (!slug) errs.push("slug is required");
  if (!Number.isFinite(price) || price < 0)
    errs.push("price must be a non-negative number");
  if (!categoryId) errs.push("categoryId is required");
  if (!Number.isFinite(inStock) || inStock < 0)
    errs.push("inStock must be a non-negative number");

  if (errs.length) return { ok: false, error: errs.join(", ") };

  clean.title = title;
  clean.slug = slug;
  clean.price = Math.round(price * 100) / 100; // Keep 2 decimal places
  clean.categoryId = categoryId;
  clean.inStock = Math.floor(inStock); // Integer stock quantity

  clean.manufacturer = row.manufacturer
    ? String(row.manufacturer).trim()
    : null;
  clean.description = row.description ? String(row.description).trim() : null;
  clean.mainImage = row.mainImage ? String(row.mainImage).trim() : null;

  return { ok: true, data: clean };
}

async function parseCsvBufferToRows(buffer) {
  const text = buffer.toString("utf-8");
  const records = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  return records;
}

function computeBatchStatus(successCount, errorCount) {
  if (successCount > 0 && errorCount === 0) return "COMPLETED";
  if (successCount > 0 && errorCount > 0) return "PARTIAL";
  if (successCount === 0 && errorCount > 0) return "FAILED";
  return "PENDING";
}

// Create products + items for valid rows, error items for invalid
async function createBatchWithItems(tx, batchId, validRows, errorRows) {
  const uniqueCategoryIds = [...new Set(validRows.map((r) => r.categoryId))];

  const categories = await tx.category.findMany({
    where: {
      OR: [
        { id: { in: uniqueCategoryIds } },
        { name: { in: uniqueCategoryIds } },
      ],
    },
    select: { id: true, name: true },
  });

  const categoryMap = new Map();
  categories.forEach((cat) => {
    categoryMap.set(cat.id, cat.id);
    categoryMap.set(cat.name.toLowerCase(), cat.id);
  });

  const tasks = validRows.map((row) => async () => {
    const resolvedCategoryId =
      categoryMap.get(row.categoryId) ||
      categoryMap.get(row.categoryId.toLowerCase());

    if (!resolvedCategoryId) {
      await tx.bulk_upload_item.create({
        data: {
          batchId,
          title: row.title,
          slug: row.slug,
          price: row.price,
          manufacturer: row.manufacturer,
          description: row.description,
          mainImage: row.mainImage,
          categoryId: row.categoryId,
          inStock: row.inStock,
          status: "ERROR",
          error: `Category not found: ${row.categoryId}`,
        },
      });
      return { success: false };
    }

    try {
      const product = await tx.product.create({
        data: {
          title: row.title,
          slug: row.slug,
          price: row.price,
          rating: 5,
          description: row.description ?? "",
          manufacturer: row.manufacturer ?? "",
          mainImage: row.mainImage ?? "",
          categoryId: resolvedCategoryId,
          inStock: row.inStock,
        },
      });

      await tx.bulk_upload_item.create({
        data: {
          batchId,
          productId: product.id,
          title: row.title,
          slug: row.slug,
          price: row.price,
          manufacturer: row.manufacturer,
          description: row.description,
          mainImage: row.mainImage,
          categoryId: resolvedCategoryId,
          inStock: row.inStock,
          status: "CREATED",
          error: null,
        },
      });
      return { success: true };
    } catch (e) {
      await tx.bulk_upload_item.create({
        data: {
          batchId,
          title: row.title,
          slug: row.slug,
          price: row.price,
          manufacturer: row.manufacturer,
          description: row.description,
          mainImage: row.mainImage,
          categoryId: resolvedCategoryId || row.categoryId,
          inStock: row.inStock,
          status: "ERROR",
          error: e?.message || "Create failed",
        },
      });
      return { success: false };
    }
  });

  if (errorRows.length > 0) {
    const errorItems = errorRows.map((err) => ({
      batchId,
      title: "",
      slug: "",
      price: 0,
      manufacturer: null,
      description: null,
      mainImage: null,
      categoryId: "",
      inStock: 0,
      status: "ERROR",
      error: `Row ${err.index}: ${err.error}`,
    }));
    await createManyInBatches(tx, "bulk_upload_item", errorItems, CREATE_MANY_BATCH_SIZE);
  }

  const productResults = await promisePool(tasks, MAX_CONCURRENT);

  let success = 0;
  let failed = errorRows.length;
  for (const result of productResults) {
    if (result.success) success++;
    else failed++;
  }

  return { successCount: success, errorCount: failed };
}

async function getBatchSummary(prisma, batchId) {
  const total = await prisma.bulk_upload_item.count({ where: { batchId } });
  const errors = await prisma.bulk_upload_item.count({
    where: { batchId, status: "ERROR" },
  });
  const created = await prisma.bulk_upload_item.count({
    where: { batchId, status: "CREATED" },
  });
  const updated = await prisma.bulk_upload_item.count({
    where: { batchId, status: "UPDATED" },
  });
  return { total, errors, created, updated };
}

async function canDeleteProductsForBatch(prisma, batchId) {
  const items = await prisma.bulk_upload_item.findMany({
    where: { batchId, productId: { not: null } },
    select: { productId: true },
  });
  const productIds = items.map((i) => i.productId).filter(Boolean);

  if (productIds.length === 0) {
    return { canDelete: true, blockedProductIds: [] };
  }

  const referenced = await prisma.customer_order_product.findMany({
    where: { productId: { in: productIds } },
    select: { productId: true },
  });

  const blocked = new Set(referenced.map((r) => r.productId));
  const blockedList = productIds.filter((id) => blocked.has(id));

  if (blockedList.length > 0) {
    return {
      canDelete: false,
      reason: "Some products are in orders",
      blockedProductIds: blockedList,
    };
  }

  return { canDelete: true, blockedProductIds: [] };
}

async function applyItemUpdates(tx, batchId, updates) {
  const ids = updates.map((u) => u.itemId);
  const items = await tx.bulk_upload_item.findMany({
    where: { id: { in: ids }, batchId },
    select: { id: true, productId: true },
  });
  const byId = new Map(items.map((i) => [i.id, i]));

  const tasks = updates.map((upd) => async () => {
    const current = byId.get(upd.itemId);
    if (!current) return null;

    const rawPrice = Number(upd.price);
    const price = Number.isFinite(rawPrice) && rawPrice >= 0
      ? Math.round(rawPrice * 100) / 100
      : 0;

    const rawInStock = Number(upd.inStock);
    const inStock = Number.isFinite(rawInStock) && rawInStock >= 0 ? Math.floor(rawInStock) : 0;

    if (current.productId) {
      await tx.product.update({
        where: { id: current.productId },
        data: { price, inStock },
      });
    }

    const updatedItem = await tx.bulk_upload_item.update({
      where: { id: upd.itemId },
      data: { price, inStock, status: "UPDATED", error: null },
    });
    return updatedItem;
  });

  const results = await promisePool(tasks, MAX_CONCURRENT);
  return results.filter(Boolean);
}

module.exports = {
  parseCsvBufferToRows,
  validateRow,
  createBatchWithItems,
  computeBatchStatus,
  getBatchSummary,
  canDeleteProductsForBatch,
  applyItemUpdates,
};
