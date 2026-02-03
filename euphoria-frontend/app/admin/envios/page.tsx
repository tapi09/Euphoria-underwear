'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminShippingPage() {
    const router = useRouter();
    const [shippingOptions, setShippingOptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingOption, setEditingOption] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        estimatedDays: '',
        freeShippingThreshold: '',
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('userRole');

        if (!token || userRole !== 'ADMIN') {
            router.push('/login');
            return;
        }

        fetchShipping();
    }, [router]);

    const fetchShipping = async () => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/shipping`);
            const data = await response.json();
            setShippingOptions(data.data || []);
        } catch (error) {
            console.error('Error al cargar opciones de envío:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (option: any) => {
        setEditingOption(option);
        setFormData({
            name: option.name,
            description: option.description || '',
            price: option.price.toString(),
            estimatedDays: option.estimatedDays?.toString() || '',
            freeShippingThreshold: option.freeShippingThreshold?.toString() || '',
        });
    };

    const handleSave = async () => {
        if (!editingOption) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/shipping/admin/${editingOption.configKey}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        ...formData,
                        price: parseFloat(formData.price),
                        estimatedDays: formData.estimatedDays ? parseInt(formData.estimatedDays) : null,
                        freeShippingThreshold: formData.freeShippingThreshold
                            ? parseFloat(formData.freeShippingThreshold)
                            : null,
                    }),
                }
            );

            if (response.ok) {
                fetchShipping();
                setEditingOption(null);
                setFormData({
                    name: '',
                    description: '',
                    price: '',
                    estimatedDays: '',
                    freeShippingThreshold: '',
                });
            }
        } catch (error) {
            console.error('Error al guardar configuración de envío:', error);
        }
    };

    if (loading) {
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
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                        ← Volver al Panel
                    </Link>
                </div>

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
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Días estimados
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.estimatedDays}
                                                onChange={(e) => setFormData({ ...formData, estimatedDays: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Envío gratis desde ($)
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.freeShippingThreshold}
                                                onChange={(e) => setFormData({ ...formData, freeShippingThreshold: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSave}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            Guardar
                                        </button>
                                        <button
                                            onClick={() => setEditingOption(null)}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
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
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            Editar
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 mt-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Precio</p>
                                            <p className="text-lg font-semibold text-gray-900">
                                                ${option.price.toFixed(2)}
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
