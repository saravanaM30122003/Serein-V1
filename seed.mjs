// Loads your 7 products and the demo account. Run once: node seed.mjs
import { readFileSync } from 'node:fs';

const API = process.env.API ?? 'http://localhost:8080/api';

async function call(path, method = 'GET', body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error(`${method} ${path}: ${res.status} ${text}`), { status: res.status });
  return text ? JSON.parse(text) : null;
}

const source = readFileSync(new URL('./src/data/products.ts', import.meta.url), 'utf8');
const products = [...source.matchAll(/name: '(.+?)',\s*code: '(.+?)',\s*price: (\d+),\s*image: '(.+?)',\s*category: '(.+?)'/g)]
  .map(([, name, code, price, image, category]) => ({ name, code, price: Number(price), image, category }));

async function findOrCreate(listPath, createPath, match, body) {
  return (await call(listPath)).find(match) ?? call(createPath, 'POST', body);
}

const role = await findOrCreate('/roles', '/roles', r => r.roleName === 'CUSTOMER', { roleName: 'CUSTOMER' });
try {
  await call(`/users?roleId=${role.id}`, 'POST', {
    name: 'Ananya Sharma', email: 'ananya.sharma@example.com', password: 'serein2026',
  });
} catch (e) {
  if (e.status !== 409) throw e;
}

const fragrance = await findOrCreate('/fragrances', '/admin/fragrances', f => f.name === 'Signature', { name: 'Signature' });
const size = await findOrCreate('/sizes', '/admin/sizes', s => s.weightGrams === 100, { weightGrams: 100 });
const existing = (await call('/admin/products?size=200')).items;

for (const p of products) {
  const category = await findOrCreate('/categories', '/admin/categories', c => c.name === p.category, { name: p.category });
  const found = existing.find(e => e.name === p.name);
  const { id } = found ?? await call('/admin/products', 'POST', { categoryId: category.id, name: p.name });
  const detail = await call(`/admin/products/${id}`);
  if (!detail.variants.length) {
    await call(`/admin/products/${id}/variants`, 'POST', {
      fragranceId: fragrance.id, sizeId: size.id, sku: p.code, price: p.price, stock: 20,
    });
  }
  if (!detail.images.length) {
    await call(`/admin/products/${id}/images`, 'POST', { imageUrl: p.image, primary: true });
  }
  console.log('Ready:', p.name);
}
