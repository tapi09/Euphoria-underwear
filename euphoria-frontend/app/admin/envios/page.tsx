'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { shippingAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

export default function AdminShippingPage() {
    const router = useRouter();
    const { isAdmin, isReady } = useAuthStore();
    const [shippingOptions, setShippingOptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingOption, setEditingOption] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        estimatedDays: '',
        freeShippingThreshold: '',
    });

    useEffect(() => {
        if (isReady() && !isAdmin()) {
            router.push('/login');
        } else if (isReady() && isAdmin()) {
            fetchShipping();
        }
    }, [isReady, isAdmin, router]);

    const fetchShipping = async () => {
        try {
            setLoading(true);
            const response = await shippingAPI.getAll();
            if (response.success && Array.isArray(response.data)) {
                setShippingOptions(response.data);
            } else {
                setShippingOptions([]);
            }
        } catch (error: any) {
            console.error('Error al cargar opciones de envío:', error);
            toast.error('Error al cargar opciones de envío');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (option: any) => {
        setEditingOption(option);
        setFormData({
            name: option.name,
            description: option.description || '',
            price: option.price?.toString() || '0',
            estimatedDays: option.estimatedDays?.toString() || '',
            freeShippingThreshold: option.freeShippingThreshold?.toString() || '',
        });
    };

    const handleSave = async () => {
        if (!editingOption) return;

        if (!formData.name.trim()) {
            toast.error('El nombre es obligatorio');
            return;
        }
        if (!formData.price || isNaN(parseFloat(formData.price)) || parseFloat(formData.price) < 0) {
            toast.error('El precio debe ser un número positivo');
            return;
        }

        try {
            setSaving(true);
            await shippingAPI.update(editingOption.configKey, {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                estimatedDays: formData.estimatedDays ? parseInt(formData.estimatedDays) : null,
                freeShippingThreshold: formData.freeShippingThreshold
                    ? parseFloat(formData.freeShippingThreshold)
                    : null,
            });

            toast.success('Configuración de envío guardada correctamente');
            setEditingOption(null);
            setFormData({ name: '', description: '', price: '', estimatedDays: '', freeShippingThreshold: '' });
            await fetchShipping();
        } catch (error: any) {
            console.error('Error al guardar configuración de envío:', error);
            toast.error(error.response?.data?.error || 'Error al guardar configuración');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setEditingOption(null);
        setFormData({ name: '', description: '', price: '', estimatedDays: '', freeShippingThreshold: '' });
    };

    if (!isReady() || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Cargando...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Configuración de Envíos</h1>
                        <p className="text-gray-600 mt-2">Administra precios y opciones de envío</p>
                    </div>
                    <Link
                        href="/admin"
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        ← Volver al Panel
                    </Link>
                </div>

                {shippingOptions.length === 0 && (
                    <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                        No hay opciones de envío configuradas.
                    </div>
                )}

                <div className="grid gap-6">
                    {shippingOptions.map((option) => (
                        <div key={option.id} className="bg-white rounded-lg shadow p-6">
                            {editingOption?.id === option.id ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Nombre
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Descripción
                                        </label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                        />
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Precio ($)
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Días estimados
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={formData.estimatedDays}
                                                onChange={(e) => setFormData({ ...formData, estimatedDays: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Envío gratis desde ($)
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={formData.freeShippingThreshold}
                                                onChange={(e) => setFormData({ ...formData, freeShippingThreshold: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {saving ? 'Guardando...' : 'Guardar'}
                                        </button>
                                        <button
                                            onClick={handleCancel}
                                            disabled={saving}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors disabled:opacity-50"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-semibold text-gray-900">{option.name}</h3>
                                            <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                                        </div>
                                        <button
                                            onClick={() => handleEdit(option)}
                                            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                                        >
                                            Editar
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 mt-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Precio</p>
                                            <p className="text-lg font-semibold text-gray-900">
                                                ${option.price?.toFixed(2) || '0.00'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Días estimados</p>
                                            <p className="text-lg font-semibold text-gray-900">
                                                {option.estimatedDays || '-'} días
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Envío gratis desde</p>
                                            <p className="text-lg font-semibold text-gray-900">
                                                {option.freeShippingThreshold
                                                    ? `$${option.freeShippingThreshold.toFixed(2)}`
                                                    : 'No aplica'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
