'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminAPI, categoryAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

export default function AdminPage() {
    const router = useRouter();
    const { user, isAdmin, isReady } = useAuthStore();

    const [metrics, setMetrics] = useState<any>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [loadingMetrics, setLoadingMetrics] = useState(true);

    // Bulk pricing state
    const [bulkPercentage, setBulkPercentage] = useState('');
    const [bulkCategory, setBulkCategory] = useState('');
    const [showBulkConfirm, setShowBulkConfirm] = useState(false);
    const [updatingPrices, setUpdatingPrices] = useState(false);

    useEffect(() => {
        if (isReady() && !isAdmin()) {
            router.push('/login');
        } else if (isReady() && isAdmin()) {
            fetchMetrics();
            fetchCategories();
        }
    }, [isReady, isAdmin, router]);

    const fetchMetrics = async () => {
        try {
            setLoadingMetrics(true);
            const response = await adminAPI.getMetrics();
            if (response.success) {
                setMetrics(response.data);
            }
        } catch (error: any) {
            console.error('Error al cargar métricas:', error);
            toast.error('Error al cargar métricas del dashboard');
        } finally {
            setLoadingMetrics(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            if (response.success && Array.isArray(response.data)) {
                setCategories(response.data);
            }
        } catch (error: any) {
            console.error('Error al cargar categorías:', error);
        }
    };

    const handleBulkPriceUpdate = async () => {
        const pct = parseFloat(bulkPercentage);
        if (isNaN(pct) || pct === 0) {
            toast.error('Ingresa un porcentaje válido distinto de 0');
            return;
        }

        try {
            setUpdatingPrices(true);
            const response = await adminAPI.bulkPriceUpdate(pct, bulkCategory || undefined);
            if (response.success) {
                toast.success(response.message || `${response.data?.updatedCount} productos actualizados`);
                setShowBulkConfirm(false);
                setBulkPercentage('');
                setBulkCategory('');
                await fetchMetrics();
            }
        } catch (error: any) {
            console.error('Error al actualizar precios:', error);
            toast.error(error.response?.data?.error || 'Error al actualizar precios');
        } finally {
            setUpdatingPrices(false);
        }
    };

    if (!isReady() || loadingMetrics) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-xl text-gray-600">Cargando dashboard...</div>
            </div>
        );
    }

    const statusColors: Record<string, string> = {
        PENDING: 'bg-yellow-100 text-yellow-800',
        PAYMENT_PROCESSING: 'bg-blue-100 text-blue-800',
        PAID: 'bg-green-100 text-green-800',
        SHIPPED: 'bg-purple-100 text-purple-800',
        DELIVERED: 'bg-emerald-100 text-emerald-800',
        CANCELLED: 'bg-red-100 text-red-800',
        REFUNDED: 'bg-gray-100 text-gray-800',
    };

    const statusLabels: Record<string, string> = {
        PENDING: 'Pendiente',
        PAYMENT_PROCESSING: 'Procesando Pago',
        PAID: 'Pagado',
        SHIPPED: 'Enviado',
        DELIVERED: 'Entregado',
        CANCELLED: 'Cancelado',
        REFUNDED: 'Reembolsado',
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                        <p className="text-gray-600 mt-1">
                            Bienvenido, <span className="font-semibold">{user?.firstName}</span>
                        </p>
                    </div>
                    <Link href="/" className="text-pink-600 hover:text-pink-700 font-medium">
                        ← Volver a la tienda
                    </Link>
                </div>

                {/* Quick Stats */}
                {metrics && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
                            <p className="text-sm text-gray-500 uppercase tracking-wide">Ventas Totales</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">
                                ${Number(metrics.totalSales || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                            <p className="text-sm text-gray-500 uppercase tracking-wide">Total Pedidos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.totalOrders}</p>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-purple-500">
                            <p className="text-sm text-gray-500 uppercase tracking-wide">Productos</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.totalProducts}</p>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-pink-500">
                            <p className="text-sm text-gray-500 uppercase tracking-wide">Usuarios</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.totalUsers}</p>
                        </div>
                    </div>
                )}

                {/* Orders by Status */}
                {metrics?.ordersByStatus && (
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pedidos por Estado</h2>
                        <div className="flex flex-wrap gap-3">
                            {Object.entries(metrics.ordersByStatus).map(([status, count]) => (
                                <div
                                    key={status}
                                    className={`px-4 py-2 rounded-full text-sm font-medium ${statusColors[status] || 'bg-gray-100 text-gray-700'}`}
                                >
                                    {statusLabels[status] || status}: <span className="font-bold">{count as number}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Two columns: Low Stock + Top Products */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Low Stock Alerts */}
                    {metrics?.lowStockProducts && metrics.lowStockProducts.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-red-500">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                ⚠️ Alertas de Stock Bajo ({metrics.lowStockProducts.length})
                            </h2>
                            <div className="space-y-3">
                                {metrics.lowStockProducts.map((p: any) => (
                                    <div key={p.id} className="flex justify-between items-center border-b pb-2">
                                        <span className="text-gray-700 font-medium">{p.name}</span>
                                        <span className={`font-bold ${p.stock <= 3 ? 'text-red-600' : 'text-orange-600'}`}>
                                            {p.stock} unidades
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Top Selling Products */}
                    {metrics?.topSellingProducts && metrics.topSellingProducts.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-amber-500">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">🏆 Productos Más Vendidos</h2>
                            <div className="space-y-3">
                                {metrics.topSellingProducts.map((p: any, idx: number) => (
                                    <div key={p.id} className="flex justify-between items-center border-b pb-2">
                                        <div>
                                            <span className="text-gray-400 mr-2">#{idx + 1}</span>
                                            <span className="text-gray-700 font-medium">{p.name}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-gray-600 text-sm">{p.totalQuantitySold} vendidos</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Bulk Price Update */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">💰 Aumento Masivo de Precios</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Porcentaje (%)</label>
                            <input
                                type="number"
                                step="0.01"
                                value={bulkPercentage}
                                onChange={(e) => setBulkPercentage(e.target.value)}
                                placeholder="ej: 15 para +15%, -10 para -10%"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Categoría (vacío = global)
                            </label>
                            <select
                                value={bulkCategory}
                                onChange={(e) => setBulkCategory(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                            >
                                <option value="">Todas las categorías</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            {!showBulkConfirm ? (
                                <button
                                    onClick={() => {
                                        const pct = parseFloat(bulkPercentage);
                                        if (isNaN(pct) || pct === 0) {
                                            toast.error('Ingresa un porcentaje válido');
                                            return;
                                        }
                                        setShowBulkConfirm(true);
                                    }}
                                    className="w-full px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                                >
                                    Aplicar Cambio
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleBulkPriceUpdate}
                                        disabled={updatingPrices}
                                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                                    >
                                        {updatingPrices ? 'Aplicando...' : '✔ Confirmar'}
                                    </button>
                                    <button
                                        onClick={() => setShowBulkConfirm(false)}
                                        disabled={updatingPrices}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors disabled:opacity-50"
                                    >
                                        ✘
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                    {showBulkConfirm && (
                        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                            ⚠️ Estás por aplicar un <strong>{bulkPercentage}%</strong> de cambio
                            {bulkCategory ? ` a la categoría "${categories.find(c => c.slug === bulkCategory)?.name || bulkCategory}"` : ' a TODOS los productos activos'}.
                            Esta acción <strong>no se puede deshacer</strong>.
                        </div>
                    )}
                </div>

                {/* Navigation Cards */}
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Gestión</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link
                        href="/admin/productos"
                        className="block bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all group border-l-4 border-pink-500"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-pink-600 transition-colors">📦 Productos</h3>
                        <p className="text-sm text-gray-500 mt-2">Agregar, editar y gestionar productos</p>
                    </Link>
                    <Link
                        href="/admin/categorias"
                        className="block bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all group border-l-4 border-blue-500"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">🏷️ Categorías</h3>
                        <p className="text-sm text-gray-500 mt-2">Organizar categorías de productos</p>
                    </Link>
                    <Link
                        href="/admin/pedidos"
                        className="block bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all group border-l-4 border-green-500"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-green-600 transition-colors">📋 Pedidos</h3>
                        <p className="text-sm text-gray-500 mt-2">Ver y gestionar pedidos</p>
                    </Link>
                    <Link
                        href="/admin/usuarios"
                        className="block bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all group border-l-4 border-purple-500"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">👥 Usuarios</h3>
                        <p className="text-sm text-gray-500 mt-2">Gestionar usuarios y roles</p>
                    </Link>
                    <Link
                        href="/admin/envios"
                        className="block bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all group border-l-4 border-amber-500"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-amber-600 transition-colors">🚚 Envíos</h3>
                        <p className="text-sm text-gray-500 mt-2">Configurar opciones de envío</p>
                    </Link>
                    <Link
                        href="/admin/contenido"
                        className="block bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all group border-l-4 border-teal-500"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-teal-600 transition-colors">📝 Contenido</h3>
                        <p className="text-sm text-gray-500 mt-2">Editar secciones de contenido</p>
                    </Link>
                </div>
            </div>
        </div>
    );
}
