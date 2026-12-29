import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardList,
  Gift,
  ImagePlus,
  Minus,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  Weight,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import * as api from '../api';
import type { OrderStatus, ShippingSettings, UserProfile } from '../types/Store';

interface AdminPageProps {
  profile: UserProfile;
  token: string;
  onCatalogChange: () => void;
  onShippingChange: (settings: ShippingSettings) => void;
  onAuthExpired: () => void;
}

type AdminTab = 'products' | 'categories' | 'fragrances' | 'sizes' | 'orders' | 'settings';
type ProductFilter = 'all' | 'active' | 'inactive';
type OrderFilter = 'ALL' | OrderStatus;

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  PLACED: 'bg-serein-blush text-serein-rose-dark border-serein-rose/40',
  ACCEPTED: 'bg-[#fdf4e3] text-[#8a5d1c] border-[#ecd5a7]',
  SHIPPED: 'bg-[#eaf0f8] text-[#2e4d73] border-[#c9d8ec]',
  DELIVERED: 'bg-[#e8f1ea] text-[#2f5d3a] border-[#c8dfc9]',
  CANCELLED: 'bg-[#fbeaea] text-[#9b3d42] border-[#efc9cb]',
};

const ORDER_FILTERS: OrderFilter[] = ['ALL', 'PLACED', 'ACCEPTED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return 'Only JPG, PNG, and WebP images are allowed.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image must be 2 MB or smaller.';
  }
  return null;
}

interface DraftState {
  productId: number | null;
  productPayloadKey: string | null;
  variantId: number | null;
  uploadedUrl: string | null;
  uploadedFileKey: string | null;
}

const EMPTY_DRAFT: DraftState = {
  productId: null,
  productPayloadKey: null,
  variantId: null,
  uploadedUrl: null,
  uploadedFileKey: null,
};

function fileKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function AdminPage({ profile, token, onCatalogChange, onShippingChange, onAuthExpired }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [categories, setCategories] = useState<api.CategoryDto[]>([]);
  const [fragrances, setFragrances] = useState<api.FragranceDto[]>([]);
  const [sizes, setSizes] = useState<api.CandleSizeDto[]>([]);
  const [products, setProducts] = useState<api.ProductDetailDto[]>([]);
  const [orders, setOrders] = useState<api.AdminOrderDto[]>([]);
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('ALL');
  const [orderNotes, setOrderNotes] = useState<Record<number, string>>({});
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [shippingFeeInput, setShippingFeeInput] = useState('79');
  const [freeShippingMinInput, setFreeShippingMinInput] = useState('999');
  const [giftWrapEnabledInput, setGiftWrapEnabledInput] = useState(true);
  const [giftWrapFeeInput, setGiftWrapFeeInput] = useState('0');
  const [savingShipping, setSavingShipping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [productFilter, setProductFilter] = useState<ProductFilter>('all');

  // Create Product single-form state
  const [newCategoryId, setNewCategoryId] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newFragranceId, setNewFragranceId] = useState('');
  const [newSizeId, setNewSizeId] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('0');
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [savingProduct, setSavingProduct] = useState(false);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  // Edit product state
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editProductForm, setEditProductForm] = useState({
    categoryId: '',
    name: '',
    description: '',
  });

  // Edit variant state
  const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
  const [editVariantForm, setEditVariantForm] = useState({
    sku: '',
    price: '',
    active: true,
  });

  // Stock delta inputs keyed by variantId
  const [stockDeltas, setStockDeltas] = useState<Record<number, string>>({});

  // Add variant to existing product
  const [addingVariantFor, setAddingVariantFor] = useState<number | null>(null);
  const [extraVariant, setExtraVariant] = useState({
    fragranceId: '',
    sizeId: '',
    sku: '',
    price: '',
    stock: '0',
  });

  // Add image to existing product
  const [addingImageFor, setAddingImageFor] = useState<number | null>(null);
  const [extraImageFile, setExtraImageFile] = useState<File | null>(null);
  const [extraImagePreview, setExtraImagePreview] = useState<string | null>(null);
  const [extraImagePrimary, setExtraImagePrimary] = useState(true);

  // Categories form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editCatForm, setEditCatForm] = useState({ name: '', description: '' });

  // Fragrances form
  const [fragName, setFragName] = useState('');
  const [editingFragId, setEditingFragId] = useState<number | null>(null);
  const [editFragName, setEditFragName] = useState('');

  // Sizes form
  const [sizeWeight, setSizeWeight] = useState('');
  const [editingSizeId, setEditingSizeId] = useState<number | null>(null);
  const [editSizeWeight, setEditSizeWeight] = useState('');

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof api.ApiError && err.status === 401) {
        window.alert('Admin session expired. Please sign in again.');
        onAuthExpired();
        return;
      }
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setBanner({ kind: 'err', text: message });
    },
    [onAuthExpired]
  );

  const loadAll = useCallback(async () => {
    if (!token) {
      onAuthExpired();
      return;
    }
    try {
      const [cats, frags, szs, prods, ords, ship] = await Promise.all([
        api.fetchCategories(),
        api.fetchFragrances(),
        api.fetchSizes(),
        api.fetchAdminProducts(token),
        api.fetchAdminOrders(token),
        api.fetchShippingSettings(),
      ]);
      setCategories(cats);
      setFragrances(frags);
      setSizes(szs);
      setProducts(prods);
      setOrders(ords);
      setOrderNotes(prev => {
        const next = { ...prev };
        for (const o of ords) {
          if (next[o.id] === undefined) next[o.id] = o.adminNote ?? '';
        }
        return next;
      });
      setShippingFeeInput(String(ship.shippingFee));
      setFreeShippingMinInput(String(ship.freeShippingMin));
      setGiftWrapEnabledInput(Boolean(ship.giftWrapEnabled));
      setGiftWrapFeeInput(String(ship.giftWrapFee ?? 0));
      setNewCategoryId(prev => prev || (cats[0] ? String(cats[0].id) : ''));
      setNewFragranceId(prev => prev || (frags[0] ? String(frags[0].id) : ''));
      setNewSizeId(prev => prev || (szs[0] ? String(szs[0].id) : ''));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token, onAuthExpired, handleError]);

  useEffect(() => {
    if (!token) {
      onAuthExpired();
      return;
    }
    let cancelled = false;
    Promise.all([
      api.fetchCategories(),
      api.fetchFragrances(),
      api.fetchSizes(),
      api.fetchAdminProducts(token),
      api.fetchAdminOrders(token),
      api.fetchShippingSettings(),
    ])
      .then(([cats, frags, szs, prods, ords, ship]) => {
        if (cancelled) return;
        setCategories(cats);
        setFragrances(frags);
        setSizes(szs);
        setProducts(prods);
        setOrders(ords);
        const notes: Record<number, string> = {};
        for (const o of ords) notes[o.id] = o.adminNote ?? '';
        setOrderNotes(notes);
        setShippingFeeInput(String(ship.shippingFee));
        setFreeShippingMinInput(String(ship.freeShippingMin));
        setGiftWrapEnabledInput(Boolean(ship.giftWrapEnabled));
        setGiftWrapFeeInput(String(ship.giftWrapFee ?? 0));
        setNewCategoryId(prev => prev || (cats[0] ? String(cats[0].id) : ''));
        setNewFragranceId(prev => prev || (frags[0] ? String(frags[0].id) : ''));
        setNewSizeId(prev => prev || (szs[0] ? String(szs[0].id) : ''));
      })
      .catch(err => {
        if (!cancelled) handleError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, onAuthExpired, handleError]);

  useEffect(() => {
    return () => {
      if (newImagePreview) URL.revokeObjectURL(newImagePreview);
    };
  }, [newImagePreview]);

  useEffect(() => {
    return () => {
      if (extraImagePreview) URL.revokeObjectURL(extraImagePreview);
    };
  }, [extraImagePreview]);

  const showOk = (text: string) => setBanner({ kind: 'ok', text });

  const refreshAfterMutation = async (message: string) => {
    await loadAll();
    onCatalogChange();
    showOk(message);
  };

  const filteredProducts = useMemo(() => {
    if (productFilter === 'active') return products.filter(p => p.active);
    if (productFilter === 'inactive') return products.filter(p => !p.active);
    return products;
  }, [products, productFilter]);

  const usageCounts = useMemo(() => {
    const categoryCount: Record<number, number> = {};
    const fragranceCount: Record<number, number> = {};
    const sizeCount: Record<number, number> = {};
    for (const p of products) {
      categoryCount[p.categoryId] = (categoryCount[p.categoryId] ?? 0) + 1;
      for (const v of p.variants) {
        fragranceCount[v.fragranceId] = (fragranceCount[v.fragranceId] ?? 0) + 1;
        sizeCount[v.sizeId] = (sizeCount[v.sizeId] ?? 0) + 1;
      }
    }
    return { categoryCount, fragranceCount, sizeCount };
  }, [products]);

  const handleSelectNewImage = (file: File | null) => {
    if (newImagePreview) {
      URL.revokeObjectURL(newImagePreview);
      setNewImagePreview(null);
    }
    if (!file) {
      setNewImageFile(null);
      return;
    }
    const err = validateImageFile(file);
    if (err) {
      setBanner({ kind: 'err', text: err });
      setNewImageFile(null);
      if (newFileInputRef.current) newFileInputRef.current.value = '';
      return;
    }
    setBanner(null);
    setNewImageFile(file);
    setNewImagePreview(URL.createObjectURL(file));
  };

  const resetCreateForm = () => {
    setNewName('');
    setNewDescription('');
    setNewSku('');
    setNewPrice('');
    setNewStock('0');
    if (newImagePreview) URL.revokeObjectURL(newImagePreview);
    setNewImagePreview(null);
    setNewImageFile(null);
    if (newFileInputRef.current) newFileInputRef.current.value = '';
    setDraft(EMPTY_DRAFT);
  };

  const handleCreateProductFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);

    const categoryId = Number(newCategoryId);
    const fragranceId = Number(newFragranceId);
    const sizeId = Number(newSizeId);
    const price = Number(newPrice);
    const stock = Number(newStock);
    const trimmedName = newName.trim();
    const trimmedDesc = newDescription.trim();
    const trimmedSku = newSku.trim();

    if (!categoryId) return setBanner({ kind: 'err', text: 'Please select a category.' });
    if (!fragranceId) return setBanner({ kind: 'err', text: 'Please select a fragrance.' });
    if (!sizeId) return setBanner({ kind: 'err', text: 'Please select a size.' });
    if (!trimmedName) return setBanner({ kind: 'err', text: 'Product name is required.' });
    if (!trimmedSku) return setBanner({ kind: 'err', text: 'SKU is required.' });
    if (!Number.isFinite(price) || price < 0.01) {
      return setBanner({ kind: 'err', text: 'Price must be at least 0.01.' });
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return setBanner({ kind: 'err', text: 'Stock must be 0 or a positive whole number.' });
    }
    if (!newImageFile && !draft.uploadedUrl) {
      return setBanner({ kind: 'err', text: 'Please choose a product image (JPG, PNG, or WebP).' });
    }

    setSavingProduct(true);
    let currentDraft = { ...draft };

    try {
      // Upload image first so an invalid/failed upload never leaves an orphan product.
      let imageUrl = currentDraft.uploadedUrl;
      const selectedKey = newImageFile ? fileKey(newImageFile) : null;
      if (newImageFile && (!imageUrl || currentDraft.uploadedFileKey !== selectedKey)) {
        imageUrl = await api.uploadProductImage(token, newImageFile);
        currentDraft = {
          ...currentDraft,
          uploadedUrl: imageUrl,
          uploadedFileKey: selectedKey,
        };
        setDraft(currentDraft);
      }

      // Step 4: Create product once (or update existing draft if fields changed on retry)
      const productPayload: api.ProductRequestPayload = {
        categoryId,
        name: trimmedName,
        description: trimmedDesc,
      };
      const payloadKey = JSON.stringify(productPayload);
      let productId = currentDraft.productId;
      if (productId === null) {
        const created = await api.createProduct(token, productPayload);
        productId = created.id;
        currentDraft = { ...currentDraft, productId, productPayloadKey: payloadKey };
        setDraft(currentDraft);
      } else if (currentDraft.productPayloadKey !== payloadKey) {
        await api.updateProduct(token, productId, productPayload);
        currentDraft = { ...currentDraft, productPayloadKey: payloadKey };
        setDraft(currentDraft);
      }

      // Step 5: Create variant once
      if (currentDraft.variantId === null) {
        const createdVariant = await api.addVariant(token, productId, {
          fragranceId,
          sizeId,
          sku: trimmedSku,
          price,
          stock,
        });
        currentDraft = { ...currentDraft, variantId: createdVariant.id };
        setDraft(currentDraft);
      }

      // Step 6: Attach image
      if (!imageUrl) {
        throw new Error('Image upload did not return a URL.');
      }
      await api.addProductImage(token, productId, {
        imageUrl,
        primary: true,
      });

      resetCreateForm();
      await refreshAfterMutation(`Product "${trimmedName}" created and published.`);
    } catch (err) {
      handleError(err);
      // Reload admin product list if a draft product was already created so user sees its state.
      if (currentDraft.productId !== null) {
        api.fetchAdminProducts(token).then(setProducts).catch(() => {});
        onCatalogChange();
      }
    } finally {
      setSavingProduct(false);
    }
  };

  // Category CRUD
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.createCategory(token, { name: catName.trim(), description: catDesc.trim() });
      setCatName('');
      setCatDesc('');
      await refreshAfterMutation('Category added.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveCategory = async (id: number) => {
    if (!editCatForm.name.trim()) return;
    try {
      await api.updateCategory(token, id, {
        name: editCatForm.name.trim(),
        description: editCatForm.description.trim(),
      });
      setEditingCatId(null);
      await refreshAfterMutation('Category updated.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleDeleteCategory = async (c: api.CategoryDto) => {
    const usedBy = usageCounts.categoryCount[c.id] ?? 0;
    if (usedBy > 0) {
      setBanner({
        kind: 'err',
        text: `Cannot delete category "${c.name}" because it is used by ${usedBy} product(s). Move those products to another category first.`,
      });
      return;
    }
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.deleteCategory(token, c.id);
      await refreshAfterMutation('Category deleted.');
    } catch (err) {
      handleError(err);
    }
  };

  // Fragrance CRUD
  const handleAddFragrance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fragName.trim()) return;
    try {
      await api.createFragrance(token, { name: fragName.trim() });
      setFragName('');
      await refreshAfterMutation('Fragrance added.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveFragrance = async (id: number) => {
    if (!editFragName.trim()) return;
    try {
      await api.updateFragrance(token, id, { name: editFragName.trim() });
      setEditingFragId(null);
      await refreshAfterMutation('Fragrance updated.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleDeleteFragrance = async (f: api.FragranceDto) => {
    const usedBy = usageCounts.fragranceCount[f.id] ?? 0;
    if (usedBy > 0) {
      setBanner({
        kind: 'err',
        text: `Cannot delete fragrance "${f.name}" because it is used by ${usedBy} variant(s).`,
      });
      return;
    }
    if (!window.confirm(`Delete fragrance "${f.name}"?`)) return;
    try {
      await api.deleteFragrance(token, f.id);
      await refreshAfterMutation('Fragrance deleted.');
    } catch (err) {
      handleError(err);
    }
  };

  // Size CRUD
  const handleAddSize = async (e: React.FormEvent) => {
    e.preventDefault();
    const grams = Number(sizeWeight);
    if (!Number.isInteger(grams) || grams <= 0) {
      return setBanner({ kind: 'err', text: 'Weight (grams) must be a positive whole number.' });
    }
    try {
      await api.createSize(token, { weightGrams: grams });
      setSizeWeight('');
      await refreshAfterMutation('Size added.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveSize = async (id: number) => {
    const grams = Number(editSizeWeight);
    if (!Number.isInteger(grams) || grams <= 0) {
      return setBanner({ kind: 'err', text: 'Weight (grams) must be a positive whole number.' });
    }
    try {
      await api.updateSize(token, id, { weightGrams: grams });
      setEditingSizeId(null);
      await refreshAfterMutation('Size updated.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleDeleteSize = async (s: api.CandleSizeDto) => {
    const usedBy = usageCounts.sizeCount[s.id] ?? 0;
    if (usedBy > 0) {
      setBanner({
        kind: 'err',
        text: `Cannot delete size ${s.weightGrams} g because it is used by ${usedBy} variant(s).`,
      });
      return;
    }
    if (!window.confirm(`Delete size ${s.weightGrams} g?`)) return;
    try {
      await api.deleteSize(token, s.id);
      await refreshAfterMutation('Size deleted.');
    } catch (err) {
      handleError(err);
    }
  };

  // Existing product actions
  const handleStartEditProduct = (p: api.ProductDetailDto) => {
    setEditingProductId(p.id);
    setEditProductForm({
      categoryId: String(p.categoryId),
      name: p.name,
      description: p.description ?? '',
    });
  };

  const handleSaveProductEdit = async (id: number) => {
    try {
      await api.updateProduct(token, id, {
        categoryId: Number(editProductForm.categoryId),
        name: editProductForm.name.trim(),
        description: editProductForm.description.trim(),
      });
      setEditingProductId(null);
      await refreshAfterMutation('Product updated.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleToggleProductActive = async (p: api.ProductDetailDto) => {
    try {
      await api.setProductActive(token, p.id, !p.active);
      await refreshAfterMutation(
        p.active ? `"${p.name}" deactivated.` : `"${p.name}" restored to the shop.`
      );
    } catch (err) {
      handleError(err);
    }
  };

  const handleStartEditVariant = (v: api.VariantDto) => {
    setEditingVariantId(v.id);
    setEditVariantForm({
      sku: v.sku,
      price: String(v.price),
      active: v.active,
    });
  };

  const handleSaveVariantEdit = async (id: number) => {
    const price = Number(editVariantForm.price);
    if (!Number.isFinite(price) || price < 0.01) {
      return setBanner({ kind: 'err', text: 'Price must be at least 0.01.' });
    }
    try {
      await api.updateVariant(token, id, {
        sku: editVariantForm.sku.trim(),
        price,
        active: editVariantForm.active,
      });
      setEditingVariantId(null);
      await refreshAfterMutation('Variant updated.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleAdjustStock = async (variantId: number, delta: number) => {
    if (!Number.isInteger(delta) || delta === 0) return;
    try {
      await api.adjustVariantStock(token, variantId, delta);
      setStockDeltas(prev => ({ ...prev, [variantId]: '' }));
      await refreshAfterMutation('Stock updated.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleAddVariantToProduct = async (productId: number) => {
    const price = Number(extraVariant.price);
    const stock = Number(extraVariant.stock);
    if (!extraVariant.fragranceId || !extraVariant.sizeId || !extraVariant.sku.trim()) {
      return setBanner({ kind: 'err', text: 'Fragrance, size, and SKU are required.' });
    }
    if (!Number.isFinite(price) || price < 0.01) {
      return setBanner({ kind: 'err', text: 'Price must be at least 0.01.' });
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return setBanner({ kind: 'err', text: 'Stock must be 0 or higher.' });
    }
    try {
      await api.addVariant(token, productId, {
        fragranceId: Number(extraVariant.fragranceId),
        sizeId: Number(extraVariant.sizeId),
        sku: extraVariant.sku.trim(),
        price,
        stock,
      });
      setAddingVariantFor(null);
      setExtraVariant({ fragranceId: '', sizeId: '', sku: '', price: '', stock: '0' });
      await refreshAfterMutation('Variant added.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleSelectExtraImage = (file: File | null) => {
    if (extraImagePreview) {
      URL.revokeObjectURL(extraImagePreview);
      setExtraImagePreview(null);
    }
    if (!file) {
      setExtraImageFile(null);
      return;
    }
    const err = validateImageFile(file);
    if (err) {
      setBanner({ kind: 'err', text: err });
      setExtraImageFile(null);
      return;
    }
    setBanner(null);
    setExtraImageFile(file);
    setExtraImagePreview(URL.createObjectURL(file));
  };

  const handleUploadExtraImage = async (productId: number) => {
    if (!extraImageFile) {
      return setBanner({ kind: 'err', text: 'Please select an image file.' });
    }
    try {
      const url = await api.uploadProductImage(token, extraImageFile);
      await api.addProductImage(token, productId, {
        imageUrl: url,
        primary: extraImagePrimary,
      });
      setAddingImageFor(null);
      handleSelectExtraImage(null);
      setExtraImagePrimary(true);
      await refreshAfterMutation('Image uploaded.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    try {
      await api.deleteProductImage(token, imageId);
      await refreshAfterMutation('Image deleted.');
    } catch (err) {
      handleError(err);
    }
  };

  const handleRefreshOrders = async () => {
    setRefreshingOrders(true);
    try {
      const ords = await api.fetchAdminOrders(
        token,
        orderFilter === 'ALL' ? undefined : orderFilter
      );
      setOrders(ords);
      setOrderNotes(prev => {
        const next = { ...prev };
        for (const o of ords) next[o.id] = o.adminNote ?? '';
        return next;
      });
    } catch (err) {
      handleError(err);
    } finally {
      setRefreshingOrders(false);
    }
  };

  const handleSelectOrderFilter = async (nextFilter: OrderFilter) => {
    setOrderFilter(nextFilter);
    setRefreshingOrders(true);
    try {
      const ords = await api.fetchAdminOrders(
        token,
        nextFilter === 'ALL' ? undefined : nextFilter
      );
      setOrders(ords);
      setOrderNotes(prev => {
        const next = { ...prev };
        for (const o of ords) next[o.id] = o.adminNote ?? '';
        return next;
      });
    } catch (err) {
      handleError(err);
    } finally {
      setRefreshingOrders(false);
    }
  };

  const handleOrderStatusChange = async (order: api.AdminOrderDto, nextStatus: OrderStatus) => {
    if (
      nextStatus === 'CANCELLED' &&
      !window.confirm(`Cancel order SRN-${order.id} and restore stock?`)
    ) {
      return;
    }
    try {
      await api.updateOrderStatus(token, order.id, nextStatus);
      await handleRefreshOrders();
      if (nextStatus === 'CANCELLED') {
        const prods = await api.fetchAdminProducts(token);
        setProducts(prods);
        onCatalogChange();
      }
      showOk(`Order SRN-${order.id} marked as ${nextStatus}.`);
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveOrderNote = async (orderId: number) => {
    try {
      const updated = await api.updateOrderNote(token, orderId, orderNotes[orderId] ?? '');
      setOrders(prev => prev.map(o => (o.id === orderId ? updated : o)));
      setOrderNotes(prev => ({ ...prev, [orderId]: updated.adminNote ?? '' }));
      showOk(`Note saved for order SRN-${orderId}.`);
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveShippingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const fee = Number(shippingFeeInput);
    const min = Number(freeShippingMinInput);
    const wrapFee = Number(giftWrapFeeInput);
    if (!Number.isFinite(fee) || fee < 0) {
      return setBanner({ kind: 'err', text: 'Shipping fee must be 0 or greater.' });
    }
    if (!Number.isFinite(min) || min < 0) {
      return setBanner({ kind: 'err', text: 'Free-shipping minimum must be 0 or greater.' });
    }
    if (!Number.isFinite(wrapFee) || wrapFee < 0) {
      return setBanner({ kind: 'err', text: 'Gift wrap price must be 0 or greater.' });
    }
    setSavingShipping(true);
    try {
      const saved = await api.updateShippingSettings(token, {
        shippingFee: fee,
        freeShippingMin: min,
        giftWrapEnabled: giftWrapEnabledInput,
        giftWrapFee: wrapFee,
      });
      setShippingFeeInput(String(saved.shippingFee));
      setFreeShippingMinInput(String(saved.freeShippingMin));
      setGiftWrapEnabledInput(Boolean(saved.giftWrapEnabled));
      setGiftWrapFeeInput(String(saved.giftWrapFee ?? 0));
      onShippingChange(saved);
      showOk('Store settings saved.');
    } catch (err) {
      handleError(err);
    } finally {
      setSavingShipping(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink placeholder:text-serein-muted/60 outline-none focus:border-serein-rose';
  const labelClass = 'block text-[11px] uppercase tracking-[0.18em] text-serein-muted mb-1';
  const primaryBtn =
    'px-4 py-2 rounded-full bg-serein-rose-dark text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-serein-cocoa transition-colors disabled:opacity-60';
  const secondaryBtn =
    'px-3.5 py-1.5 rounded-full border border-serein-border bg-serein-surface text-xs text-serein-ink inline-flex items-center gap-1.5 hover:bg-serein-blush hover:border-serein-rose transition-colors';

  const tabs: { id: AdminTab; label: string; count?: number; icon: typeof Package }[] = [
    { id: 'orders', label: 'Orders', count: orders.length, icon: ClipboardList },
    { id: 'products', label: 'Products', count: products.length, icon: Package },
    { id: 'categories', label: 'Categories', count: categories.length, icon: Tag },
    { id: 'fragrances', label: 'Fragrances', count: fragrances.length, icon: Sparkles },
    { id: 'sizes', label: 'Sizes', count: sizes.length, icon: Weight },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  return (
    <main className="max-w-[1280px] mx-auto px-5 lg:px-10 py-8 sm:py-12 text-serein-ink space-y-6">
      {/* Header card */}
      <div className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 shadow-sm shadow-[#c98c8e]/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-serein-blush border border-serein-rose/50 flex items-center justify-center text-serein-rose-dark">
            <ShieldCheck size={20} strokeWidth={1.7} />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-serein-rose-dark font-medium">
              Catalog Admin
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl leading-tight">Admin Panel</h1>
            <p className="text-xs text-serein-muted mt-0.5">
              Signed in as {profile.name} ({profile.email})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/" className={secondaryBtn}>
            Back to store
          </Link>
          <Link to="/profile" className={secondaryBtn}>
            Profile
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setBanner(null);
              }}
              className={`px-4 py-2 rounded-full text-sm inline-flex items-center gap-2 border transition-colors ${
                active
                  ? 'bg-serein-blush text-serein-ink border-serein-rose/70 font-medium'
                  : 'bg-serein-surface text-serein-muted border-serein-border hover:text-serein-rose-dark hover:bg-serein-cream'
              }`}
            >
              <Icon size={15} />
              {tab.label}
              {tab.count !== undefined && (
                <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-serein-surface/80 text-serein-muted border border-serein-border/70">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Status banner */}
      {banner && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm border ${
            banner.kind === 'ok'
              ? 'text-[#2f5d3a] bg-[#e8f1ea] border-[#c8dfc9]'
              : 'text-[#9b3d42] bg-[#fbeaea] border-[#efc9cb]'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setBanner(null)}
            className="opacity-70 hover:opacity-100"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-serein-surface border border-serein-border rounded-3xl p-10 text-center text-sm text-serein-muted">
          Loading catalog...
        </div>
      ) : (
        <>
          {/* PRODUCTS TAB */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Single-form Add Product */}
              <section className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 shadow-sm shadow-[#c98c8e]/10">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="font-serif text-2xl">Add Product</h2>
                    <p className="text-xs text-serein-muted mt-0.5">
                      Creates the product, first variant, and uploaded primary image in one save.
                    </p>
                  </div>
                  {draft.productId !== null && (
                    <button type="button" onClick={resetCreateForm} className={secondaryBtn}>
                      Discard Draft (#{draft.productId})
                    </button>
                  )}
                </div>

                {draft.productId !== null && (
                  <p className="mb-4 text-xs text-[#2f5d3a] bg-[#e8f1ea] border border-[#c8dfc9] rounded-xl px-3.5 py-2">
                    Product #{draft.productId} is already saved
                    {draft.variantId !== null ? ` (variant #${draft.variantId} saved)` : ''}. Fix
                    the issue above and click Save again to finish without creating a duplicate.
                  </p>
                )}

                <form onSubmit={handleCreateProductFlow} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass} htmlFor="prod-category">
                        Category
                      </label>
                      <select
                        id="prod-category"
                        value={newCategoryId}
                        onChange={e => setNewCategoryId(e.target.value)}
                        className={inputClass}
                        required
                      >
                        {categories.length === 0 && <option value="">Add a category first</option>}
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelClass} htmlFor="prod-name">
                        Product Name
                      </label>
                      <input
                        id="prod-name"
                        type="text"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        placeholder="e.g. Vanilla Blossom Soy Candle"
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="prod-desc">
                      Description
                    </label>
                    <textarea
                      id="prod-desc"
                      rows={2}
                      value={newDescription}
                      onChange={e => setNewDescription(e.target.value)}
                      placeholder="Short fragrance notes or candle description"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2 border-t border-serein-border/70">
                    <div>
                      <label className={labelClass} htmlFor="prod-frag">
                        Fragrance
                      </label>
                      <select
                        id="prod-frag"
                        value={newFragranceId}
                        onChange={e => setNewFragranceId(e.target.value)}
                        className={inputClass}
                        disabled={draft.variantId !== null}
                        required
                      >
                        {fragrances.length === 0 && <option value="">Add a fragrance first</option>}
                        {fragrances.map(f => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prod-size">
                        Size (g)
                      </label>
                      <select
                        id="prod-size"
                        value={newSizeId}
                        onChange={e => setNewSizeId(e.target.value)}
                        className={inputClass}
                        disabled={draft.variantId !== null}
                        required
                      >
                        {sizes.length === 0 && <option value="">Add a size first</option>}
                        {sizes.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.weightGrams} g
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prod-sku">
                        SKU
                      </label>
                      <input
                        id="prod-sku"
                        type="text"
                        value={newSku}
                        onChange={e => setNewSku(e.target.value)}
                        placeholder="e.g. SRN-VAN-180"
                        className={inputClass}
                        disabled={draft.variantId !== null}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prod-price">
                        Price
                      </label>
                      <input
                        id="prod-price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={newPrice}
                        onChange={e => setNewPrice(e.target.value)}
                        placeholder="499"
                        className={inputClass}
                        disabled={draft.variantId !== null}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prod-stock">
                        Stock
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        step="1"
                        min="0"
                        value={newStock}
                        onChange={e => setNewStock(e.target.value)}
                        className={inputClass}
                        disabled={draft.variantId !== null}
                        required
                      />
                    </div>
                  </div>

                  {/* Image file picker + preview */}
                  <div className="pt-2 border-t border-serein-border/70 flex flex-wrap items-center gap-4">
                    <div className="w-24 h-24 rounded-2xl border border-serein-border bg-serein-cream overflow-hidden flex items-center justify-center shrink-0">
                      {newImagePreview || draft.uploadedUrl ? (
                        <img
                          src={newImagePreview ?? draft.uploadedUrl ?? ''}
                          alt="Product preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImagePlus size={22} className="text-serein-muted/60" />
                      )}
                    </div>
                    <div className="flex-1 min-w-[220px]">
                      <label className={labelClass} htmlFor="prod-image-file">
                        Primary Image (JPG, PNG, WebP · max 2 MB)
                      </label>
                      <input
                        ref={newFileInputRef}
                        id="prod-image-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={e => handleSelectNewImage(e.target.files?.[0] ?? null)}
                        className="block w-full text-xs text-serein-muted file:mr-3 file:py-2 file:px-4 file:rounded-full file:border file:border-serein-border file:text-xs file:bg-serein-blush file:text-serein-ink hover:file:border-serein-rose"
                      />
                      {draft.uploadedUrl && (
                        <p className="text-[11px] text-serein-muted mt-1">
                          Uploaded: {draft.uploadedUrl}
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={savingProduct}
                      className={`${primaryBtn} px-6 py-2.5`}
                    >
                      <Plus size={16} />
                      {savingProduct
                        ? 'Saving...'
                        : draft.productId !== null
                          ? 'Retry Save'
                          : 'Save Product'}
                    </button>
                  </div>
                </form>
              </section>

              {/* Product List */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl">All Products</h2>
                  <div className="flex items-center gap-1.5 bg-serein-blush border border-serein-border rounded-full p-1">
                    {(['all', 'active', 'inactive'] as ProductFilter[]).map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setProductFilter(f)}
                        className={`px-3 py-1 rounded-full text-xs capitalize transition-colors ${
                          productFilter === f
                            ? 'bg-serein-surface text-serein-ink font-medium'
                            : 'text-serein-muted hover:text-serein-ink'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-serein-surface border border-serein-border rounded-3xl p-8 text-center text-sm text-serein-muted">
                    No products match this filter.
                  </div>
                ) : (
                  filteredProducts.map(p => {
                    const primaryImg = p.images.find(i => i.primary) ?? p.images[0];
                    const isEditing = editingProductId === p.id;
                    return (
                      <article
                        key={p.id}
                        className={`bg-serein-surface border rounded-3xl p-5 sm:p-6 shadow-sm shadow-[#c98c8e]/10 space-y-4 ${
                          p.active ? 'border-serein-border' : 'border-serein-rose/40 opacity-85'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1 min-w-[260px]">
                            <div className="w-20 h-20 rounded-2xl border border-serein-border bg-serein-cream overflow-hidden flex items-center justify-center shrink-0">
                              {primaryImg ? (
                                <img
                                  src={primaryImg.imageUrl}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ImagePlus size={18} className="text-serein-muted/50" />
                              )}
                            </div>

                            {isEditing ? (
                              <div className="flex-1 space-y-2.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  <select
                                    value={editProductForm.categoryId}
                                    onChange={e =>
                                      setEditProductForm(prev => ({
                                        ...prev,
                                        categoryId: e.target.value,
                                      }))
                                    }
                                    className={inputClass}
                                  >
                                    {categories.map(c => (
                                      <option key={c.id} value={c.id}>
                                        {c.name}
                                      </option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    value={editProductForm.name}
                                    onChange={e =>
                                      setEditProductForm(prev => ({ ...prev, name: e.target.value }))
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <textarea
                                  rows={2}
                                  value={editProductForm.description}
                                  onChange={e =>
                                    setEditProductForm(prev => ({
                                      ...prev,
                                      description: e.target.value,
                                    }))
                                  }
                                  className={inputClass}
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveProductEdit(p.id)}
                                    className={primaryBtn}
                                  >
                                    <Check size={14} /> Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingProductId(null)}
                                    className={secondaryBtn}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-serif text-xl">{p.name}</h3>
                                  <span
                                    className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full border ${
                                      p.active
                                        ? 'bg-[#e8f1ea] text-[#2f5d3a] border-[#c8dfc9]'
                                        : 'bg-[#fbeaea] text-[#9b3d42] border-[#efc9cb]'
                                    }`}
                                  >
                                    {p.active ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                                <p className="text-xs text-serein-muted mt-0.5">
                                  #{p.id} · {p.categoryName}
                                </p>
                                {p.description && (
                                  <p className="text-xs text-serein-muted mt-1.5 max-w-2xl">
                                    {p.description}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => handleStartEditProduct(p)}
                                className={secondaryBtn}
                              >
                                <Pencil size={13} /> Edit
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setAddingVariantFor(addingVariantFor === p.id ? null : p.id);
                                setExtraVariant({
                                  fragranceId: fragrances[0] ? String(fragrances[0].id) : '',
                                  sizeId: sizes[0] ? String(sizes[0].id) : '',
                                  sku: '',
                                  price: '',
                                  stock: '0',
                                });
                              }}
                              className={secondaryBtn}
                            >
                              <Plus size={13} /> Variant
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAddingImageFor(addingImageFor === p.id ? null : p.id);
                                handleSelectExtraImage(null);
                              }}
                              className={secondaryBtn}
                            >
                              <ImagePlus size={13} /> Image
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleProductActive(p)}
                              className={secondaryBtn}
                            >
                              {p.active ? (
                                <>
                                  <Trash2 size={13} /> Deactivate
                                </>
                              ) : (
                                <>
                                  <RotateCcw size={13} /> Restore
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Variants */}
                        <div className="border-t border-serein-border/70 pt-3 space-y-2">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted">
                            Variants ({p.variants.length})
                          </p>
                          {p.variants.map(v => {
                            const editingV = editingVariantId === v.id;
                            return (
                              <div
                                key={v.id}
                                className="rounded-2xl bg-serein-cream border border-serein-border/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                              >
                                {editingV ? (
                                  <div className="flex flex-wrap items-center gap-2 flex-1">
                                    <input
                                      type="text"
                                      value={editVariantForm.sku}
                                      onChange={e =>
                                        setEditVariantForm(prev => ({ ...prev, sku: e.target.value }))
                                      }
                                      className="px-2.5 py-1.5 rounded-lg border border-serein-border bg-serein-surface text-xs w-36"
                                      placeholder="SKU"
                                    />
                                    <input
                                      type="number"
                                      step="0.01"
                                      min="0.01"
                                      value={editVariantForm.price}
                                      onChange={e =>
                                        setEditVariantForm(prev => ({
                                          ...prev,
                                          price: e.target.value,
                                        }))
                                      }
                                      className="px-2.5 py-1.5 rounded-lg border border-serein-border bg-serein-surface text-xs w-24"
                                      placeholder="Price"
                                    />
                                    <label className="inline-flex items-center gap-1.5 text-xs text-serein-ink">
                                      <input
                                        type="checkbox"
                                        checked={editVariantForm.active}
                                        onChange={e =>
                                          setEditVariantForm(prev => ({
                                            ...prev,
                                            active: e.target.checked,
                                          }))
                                        }
                                        className="accent-[#a86d70]"
                                      />
                                      Active
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveVariantEdit(v.id)}
                                      className={primaryBtn}
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingVariantId(null)}
                                      className={secondaryBtn}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                      <span className="font-medium text-serein-ink">{v.sku}</span>
                                      <span className="text-serein-muted">
                                        {v.fragrance} · {v.weightGrams} g
                                      </span>
                                      <span className="text-serein-ink">₹{v.price}</span>
                                      <span
                                        className={`px-2 py-0.5 rounded-full border ${
                                          v.stock === 0
                                            ? 'bg-[#fbeaea] text-[#9b3d42] border-[#efc9cb]'
                                            : 'bg-serein-surface text-serein-ink border-serein-border'
                                        }`}
                                      >
                                        {v.stock === 0 ? 'Sold out (0)' : `Stock: ${v.stock}`}
                                      </span>
                                      {!v.active && (
                                        <span className="text-[#9b3d42]">(Inactive)</span>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <button
                                        type="button"
                                        aria-label="Decrease stock by 1"
                                        onClick={() => handleAdjustStock(v.id, -1)}
                                        className={secondaryBtn}
                                      >
                                        <Minus size={12} />
                                      </button>
                                      <input
                                        type="number"
                                        step="1"
                                        value={stockDeltas[v.id] ?? ''}
                                        onChange={e =>
                                          setStockDeltas(prev => ({
                                            ...prev,
                                            [v.id]: e.target.value,
                                          }))
                                        }
                                        placeholder="±delta"
                                        className="w-16 px-2 py-1 rounded-full border border-serein-border bg-serein-surface text-xs text-center"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAdjustStock(v.id, Number(stockDeltas[v.id]))
                                        }
                                        className={secondaryBtn}
                                      >
                                        Apply
                                      </button>
                                      <button
                                        type="button"
                                        aria-label="Increase stock by 1"
                                        onClick={() => handleAdjustStock(v.id, 1)}
                                        className={secondaryBtn}
                                      >
                                        <Plus size={12} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleStartEditVariant(v)}
                                        className={secondaryBtn}
                                      >
                                        <Pencil size={12} /> Edit
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}

                          {/* Add Variant inline form */}
                          {addingVariantFor === p.id && (
                            <div className="rounded-2xl bg-serein-blush/50 border border-serein-rose/40 p-3 grid grid-cols-1 sm:grid-cols-6 gap-2 items-end">
                              <select
                                value={extraVariant.fragranceId}
                                onChange={e =>
                                  setExtraVariant(prev => ({ ...prev, fragranceId: e.target.value }))
                                }
                                className={inputClass}
                              >
                                {fragrances.map(f => (
                                  <option key={f.id} value={f.id}>
                                    {f.name}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={extraVariant.sizeId}
                                onChange={e =>
                                  setExtraVariant(prev => ({ ...prev, sizeId: e.target.value }))
                                }
                                className={inputClass}
                              >
                                {sizes.map(s => (
                                  <option key={s.id} value={s.id}>
                                    {s.weightGrams} g
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                placeholder="SKU"
                                value={extraVariant.sku}
                                onChange={e =>
                                  setExtraVariant(prev => ({ ...prev, sku: e.target.value }))
                                }
                                className={inputClass}
                              />
                              <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="Price"
                                value={extraVariant.price}
                                onChange={e =>
                                  setExtraVariant(prev => ({ ...prev, price: e.target.value }))
                                }
                                className={inputClass}
                              />
                              <input
                                type="number"
                                step="1"
                                min="0"
                                placeholder="Stock"
                                value={extraVariant.stock}
                                onChange={e =>
                                  setExtraVariant(prev => ({ ...prev, stock: e.target.value }))
                                }
                                className={inputClass}
                              />
                              <button
                                type="button"
                                onClick={() => handleAddVariantToProduct(p.id)}
                                className={primaryBtn}
                              >
                                Add
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Images */}
                        {(p.images.length > 0 || addingImageFor === p.id) && (
                          <div className="border-t border-serein-border/70 pt-3 space-y-2.5">
                            <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted">
                              Images ({p.images.length})
                            </p>
                            <div className="flex flex-wrap gap-3">
                              {p.images.map(img => (
                                <div
                                  key={img.id}
                                  className="relative group w-20 h-20 rounded-xl border border-serein-border overflow-hidden bg-serein-cream"
                                >
                                  <img
                                    src={img.imageUrl}
                                    alt={p.name}
                                    className="w-full h-full object-cover"
                                  />
                                  {img.primary && (
                                    <span className="absolute bottom-1 left-1 text-[9px] uppercase bg-serein-cocoa/80 text-white px-1.5 py-0.5 rounded-full">
                                      Primary
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    aria-label="Delete image"
                                    onClick={() => handleDeleteImage(img.id)}
                                    className="absolute top-1 right-1 p-1 rounded-full bg-serein-surface/90 text-[#9b3d42] border border-serein-border opacity-90 hover:opacity-100"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              ))}
                            </div>

                            {addingImageFor === p.id && (
                              <div className="rounded-2xl bg-serein-blush/50 border border-serein-rose/40 p-3 flex flex-wrap items-center gap-3">
                                {extraImagePreview && (
                                  <img
                                    src={extraImagePreview}
                                    alt="Upload preview"
                                    className="w-14 h-14 rounded-xl object-cover border border-serein-border"
                                  />
                                )}
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={e =>
                                    handleSelectExtraImage(e.target.files?.[0] ?? null)
                                  }
                                  className="text-xs text-serein-muted file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border file:border-serein-border file:bg-serein-surface file:text-xs"
                                />
                                <label className="inline-flex items-center gap-1.5 text-xs">
                                  <input
                                    type="checkbox"
                                    checked={extraImagePrimary}
                                    onChange={e => setExtraImagePrimary(e.target.checked)}
                                    className="accent-[#a86d70]"
                                  />
                                  Set as primary
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleUploadExtraImage(p.id)}
                                  className={primaryBtn}
                                >
                                  Upload
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </section>
            </div>
          )}

          {/* CATEGORIES TAB */}
          {activeTab === 'categories' && (
            <section className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-2xl">Categories</h2>
              <form
                onSubmit={handleAddCategory}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1.5fr_auto] gap-3 items-end"
              >
                <div>
                  <label className={labelClass} htmlFor="cat-name">
                    Name
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    value={catName}
                    onChange={e => setCatName(e.target.value)}
                    placeholder="e.g. Jar Candles"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="cat-desc">
                    Description
                  </label>
                  <input
                    id="cat-desc"
                    type="text"
                    value={catDesc}
                    onChange={e => setCatDesc(e.target.value)}
                    placeholder="Optional description"
                    className={inputClass}
                  />
                </div>
                <button type="submit" className={primaryBtn}>
                  <Plus size={15} /> Add
                </button>
              </form>

              <div className="space-y-2">
                {categories.map(c => {
                  const usedBy = usageCounts.categoryCount[c.id] ?? 0;
                  return (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-serein-cream border border-serein-border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    {editingCatId === c.id ? (
                      <div className="flex flex-wrap items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editCatForm.name}
                          onChange={e =>
                            setEditCatForm(prev => ({ ...prev, name: e.target.value }))
                          }
                          className="px-3 py-1.5 rounded-xl border border-serein-border bg-serein-surface text-sm"
                        />
                        <input
                          type="text"
                          value={editCatForm.description}
                          onChange={e =>
                            setEditCatForm(prev => ({ ...prev, description: e.target.value }))
                          }
                          placeholder="Description"
                          className="px-3 py-1.5 rounded-xl border border-serein-border bg-serein-surface text-sm flex-1 min-w-[160px]"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCategory(c.id)}
                          className={primaryBtn}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCatId(null)}
                          className={secondaryBtn}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium">{c.name}</p>
                            {usedBy > 0 && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-serein-blush text-serein-muted border border-serein-border">
                                Used by {usedBy} product{usedBy === 1 ? '' : 's'}
                              </span>
                            )}
                          </div>
                          {c.description && (
                            <p className="text-xs text-serein-muted">{c.description}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(c.id);
                              setEditCatForm({ name: c.name, description: c.description ?? '' });
                            }}
                            className={secondaryBtn}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={usedBy > 0}
                            title={usedBy > 0 ? `Used by ${usedBy} product(s) — reassign first` : 'Delete category'}
                            onClick={() => handleDeleteCategory(c)}
                            className={`${secondaryBtn} disabled:opacity-45 disabled:cursor-not-allowed`}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* FRAGRANCES TAB */}
          {activeTab === 'fragrances' && (
            <section className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-2xl">Fragrances</h2>
              <form
                onSubmit={handleAddFragrance}
                className="flex flex-wrap gap-3 items-end max-w-lg"
              >
                <div className="flex-1 min-w-[200px]">
                  <label className={labelClass} htmlFor="frag-name">
                    Name
                  </label>
                  <input
                    id="frag-name"
                    type="text"
                    value={fragName}
                    onChange={e => setFragName(e.target.value)}
                    placeholder="e.g. Lavender"
                    className={inputClass}
                    required
                  />
                </div>
                <button type="submit" className={primaryBtn}>
                  <Plus size={15} /> Add
                </button>
              </form>

              <div className="space-y-2">
                {fragrances.map(f => {
                  const usedBy = usageCounts.fragranceCount[f.id] ?? 0;
                  return (
                  <div
                    key={f.id}
                    className="rounded-2xl bg-serein-cream border border-serein-border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    {editingFragId === f.id ? (
                      <div className="flex flex-wrap items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editFragName}
                          onChange={e => setEditFragName(e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-serein-border bg-serein-surface text-sm flex-1 min-w-[160px]"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveFragrance(f.id)}
                          className={primaryBtn}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingFragId(null)}
                          className={secondaryBtn}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium">{f.name}</p>
                          {usedBy > 0 && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-serein-blush text-serein-muted border border-serein-border">
                              Used by {usedBy} variant{usedBy === 1 ? '' : 's'}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFragId(f.id);
                              setEditFragName(f.name);
                            }}
                            className={secondaryBtn}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={usedBy > 0}
                            title={usedBy > 0 ? `Used by ${usedBy} variant(s)` : 'Delete fragrance'}
                            onClick={() => handleDeleteFragrance(f)}
                            className={`${secondaryBtn} disabled:opacity-45 disabled:cursor-not-allowed`}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SIZES TAB */}
          {activeTab === 'sizes' && (
            <section className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-2xl">Sizes</h2>
              <form onSubmit={handleAddSize} className="flex flex-wrap gap-3 items-end max-w-lg">
                <div className="flex-1 min-w-[180px]">
                  <label className={labelClass} htmlFor="size-weight">
                    Weight (grams)
                  </label>
                  <input
                    id="size-weight"
                    type="number"
                    min="1"
                    step="1"
                    value={sizeWeight}
                    onChange={e => setSizeWeight(e.target.value)}
                    placeholder="e.g. 180"
                    className={inputClass}
                    required
                  />
                </div>
                <button type="submit" className={primaryBtn}>
                  <Plus size={15} /> Add
                </button>
              </form>

              <div className="space-y-2">
                {sizes.map(s => {
                  const usedBy = usageCounts.sizeCount[s.id] ?? 0;
                  return (
                  <div
                    key={s.id}
                    className="rounded-2xl bg-serein-cream border border-serein-border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    {editingSizeId === s.id ? (
                      <div className="flex flex-wrap items-center gap-2 flex-1">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={editSizeWeight}
                          onChange={e => setEditSizeWeight(e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-serein-border bg-serein-surface text-sm w-32"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveSize(s.id)}
                          className={primaryBtn}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSizeId(null)}
                          className={secondaryBtn}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium">{s.weightGrams} g</p>
                          {usedBy > 0 && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-serein-blush text-serein-muted border border-serein-border">
                              Used by {usedBy} variant{usedBy === 1 ? '' : 's'}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSizeId(s.id);
                              setEditSizeWeight(String(s.weightGrams));
                            }}
                            className={secondaryBtn}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={usedBy > 0}
                            title={usedBy > 0 ? `Used by ${usedBy} variant(s)` : 'Delete size'}
                            onClick={() => handleDeleteSize(s)}
                            className={`${secondaryBtn} disabled:opacity-45 disabled:cursor-not-allowed`}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Orders List */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl">Orders</h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap items-center gap-1 bg-serein-blush border border-serein-border rounded-full p-1">
                      {ORDER_FILTERS.map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => handleSelectOrderFilter(f)}
                          className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
                            orderFilter === f
                              ? 'bg-serein-surface text-serein-ink'
                              : 'text-serein-muted hover:text-serein-ink'
                          }`}
                        >
                          {f === 'ALL' ? 'All' : f}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleRefreshOrders}
                      disabled={refreshingOrders}
                      className={secondaryBtn}
                    >
                      <RefreshCw size={13} className={refreshingOrders ? 'animate-spin' : ''} />
                      Refresh
                    </button>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="bg-serein-surface border border-serein-border rounded-3xl p-8 text-center text-sm text-serein-muted">
                    No orders found for this filter.
                  </div>
                ) : (
                  orders.map(o => (
                    <article
                      key={o.id}
                      className="bg-serein-surface border border-serein-border rounded-3xl p-5 sm:p-6 shadow-sm shadow-[#c98c8e]/10 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="font-serif text-2xl">SRN-{o.id}</h3>
                            <span
                              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                                ORDER_STATUS_STYLES[o.status]
                              }`}
                            >
                              {o.status}
                            </span>
                            {o.giftWrap && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-serein-blush text-serein-rose-dark border border-serein-rose/50">
                                <Gift size={12} />
                                Gift wrap{Number(o.giftWrapFee) > 0 ? ` (Rs. ${Number(o.giftWrapFee).toFixed(2)})` : ' (Free)'}
                              </span>
                            )}
                            {o.paymentStatus && (
                              <span className="text-[11px] text-serein-muted">
                                Payment: {o.paymentStatus}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-serein-muted">
                            {new Date(o.createdAt).toLocaleString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-[0.16em] text-serein-muted">
                            Total
                          </p>
                          <p className="font-serif text-2xl font-medium">
                            Rs. {Number(o.total).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Customer & delivery details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl bg-serein-cream border border-serein-border/80 p-4 text-sm">
                        <div className="space-y-1">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted">
                            Customer
                          </p>
                          <p className="font-medium text-serein-ink">{o.customerName}</p>
                          <p className="text-xs text-serein-muted">{o.customerEmail}</p>
                          <a
                            href={`tel:${o.deliveryPhone.replace(/[^0-9+]/g, '')}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-serein-rose-dark hover:underline pt-1"
                          >
                            <Phone size={13} />
                            {o.deliveryPhone}
                          </a>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted">
                            Delivery Address
                          </p>
                          <p className="font-medium text-serein-ink">{o.deliveryName}</p>
                          <p className="text-xs text-serein-muted leading-relaxed">
                            {o.deliveryAddress}
                          </p>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="border-t border-serein-border/70 pt-3 space-y-2">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted">
                          Items ({o.items.length})
                        </p>
                        {o.items.map((item, idx) => (
                          <div
                            key={`${o.id}-${item.variantId}-${idx}`}
                            className="flex items-center justify-between gap-3 text-xs py-1"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  className="w-10 h-10 rounded-lg object-cover border border-serein-border bg-serein-cream shrink-0"
                                />
                              ) : null}
                              <span className="text-serein-ink truncate">
                                {item.productName}{' '}
                                <span className="text-serein-muted">
                                  ({item.variantLabel}) × {item.quantity}
                                </span>
                              </span>
                            </div>
                            <span className="font-medium text-serein-ink shrink-0">
                              Rs. {Number(item.lineTotal).toFixed(2)}
                            </span>
                          </div>
                        ))}
                        <div className="flex flex-wrap gap-x-5 gap-y-1 pt-2 border-t border-serein-border/50 text-[11px] text-serein-muted">
                          <span>Shipping: Rs. {Number(o.shippingFee ?? 0).toFixed(2)}</span>
                          <span>
                            Gift Wrap: {o.giftWrap ? `Yes (Rs. ${Number(o.giftWrapFee ?? 0).toFixed(2)})` : 'No'}
                          </span>
                          {Number(o.discount ?? 0) > 0 && (
                            <span className="text-[#2f5d3a]">
                              Discount: − Rs. {Number(o.discount).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Call note + status buttons */}
                      <div className="border-t border-serein-border/70 pt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                        <div className="flex-1 space-y-1.5">
                          <label className={labelClass} htmlFor={`note-${o.id}`}>
                            Call Result Note
                          </label>
                          <div className="flex gap-2">
                            <input
                              id={`note-${o.id}`}
                              type="text"
                              value={orderNotes[o.id] ?? ''}
                              onChange={e =>
                                setOrderNotes(prev => ({ ...prev, [o.id]: e.target.value }))
                              }
                              placeholder="e.g. Confirmed delivery address over call"
                              className={inputClass}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveOrderNote(o.id)}
                              className={secondaryBtn}
                            >
                              Save Note
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {o.status === 'PLACED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOrderStatusChange(o, 'ACCEPTED')}
                                className={primaryBtn}
                              >
                                <Check size={14} /> Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOrderStatusChange(o, 'CANCELLED')}
                                className={secondaryBtn}
                              >
                                <X size={14} /> Cancel
                              </button>
                            </>
                          )}
                          {o.status === 'ACCEPTED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOrderStatusChange(o, 'SHIPPED')}
                                className={primaryBtn}
                              >
                                <Truck size={14} /> Mark Shipped
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOrderStatusChange(o, 'CANCELLED')}
                                className={secondaryBtn}
                              >
                                <X size={14} /> Cancel
                              </button>
                            </>
                          )}
                          {o.status === 'SHIPPED' && (
                            <button
                              type="button"
                              onClick={() => handleOrderStatusChange(o, 'DELIVERED')}
                              className={primaryBtn}
                            >
                              <Check size={14} /> Mark Delivered
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            </div>
          )}

          {/* STORE SETTINGS TAB */}
          {activeTab === 'settings' && (
            <section className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 shadow-sm shadow-[#c98c8e]/10 space-y-5 max-w-2xl">
              <div className="flex items-center gap-2.5">
                <Settings size={18} className="text-serein-rose-dark" />
                <div>
                  <h2 className="font-serif text-2xl leading-tight">Store Settings</h2>
                  <p className="text-xs text-serein-muted">
                    Controls shipping and gift wrapping shown on the cart page and calculated at checkout. Existing orders keep their saved charges.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveShippingSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass} htmlFor="settings-ship-fee">
                      Shipping Charge (Rs.)
                    </label>
                    <input
                      id="settings-ship-fee"
                      type="number"
                      step="0.01"
                      min="0"
                      value={shippingFeeInput}
                      onChange={e => setShippingFeeInput(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="settings-ship-min">
                      Free Shipping Minimum (Rs.)
                    </label>
                    <input
                      id="settings-ship-min"
                      type="number"
                      step="0.01"
                      min="0"
                      value={freeShippingMinInput}
                      onChange={e => setFreeShippingMinInput(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div className="border-t border-serein-border/70 pt-4 space-y-4">
                  <label className="flex items-center justify-between gap-4 rounded-2xl bg-serein-cream border border-serein-border px-4 py-3 cursor-pointer select-none">
                    <div>
                      <p className="text-sm font-medium text-serein-ink">Enable Gift Wrapping</p>
                      <p className="text-xs text-serein-muted">
                        Show the gift wrap checkbox in the cart order summary.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={giftWrapEnabledInput}
                      onChange={e => setGiftWrapEnabledInput(e.target.checked)}
                      className="accent-[#a86d70] w-4 h-4 rounded"
                    />
                  </label>

                  <div className="max-w-xs">
                    <label className={labelClass} htmlFor="settings-wrap-fee">
                      Gift Wrap Price (Rs., 0 = Free)
                    </label>
                    <input
                      id="settings-wrap-fee"
                      type="number"
                      step="0.01"
                      min="0"
                      value={giftWrapFeeInput}
                      onChange={e => setGiftWrapFeeInput(e.target.value)}
                      disabled={!giftWrapEnabledInput}
                      className={`${inputClass} disabled:opacity-50`}
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={savingShipping} className={primaryBtn}>
                  <Check size={15} />
                  {savingShipping ? 'Saving...' : 'Save Store Settings'}
                </button>
              </form>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default AdminPage;
