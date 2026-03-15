'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { contentAPI, adminAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';

interface StoreConfig {
    storeName: string;
    logoUrl: string;
    email: string;
    phone: string;
    address: string;
    instagram: string;
    whatsapp: string;
    paymentMethods: {
        mercadopago: boolean;
        transfer: boolean;
        cash: boolean;
    };
}

export default function ConfigPage() {
    const router = useRouter();
    const { isAdmin, isReady } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [exists, setExists] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [config, setConfig] = useState<StoreConfig>({
        storeName: 'Euphoria Underwear',
        logoUrl: '',
        email: '',
        phone: '',
        address: '',
        instagram: '',
        whatsapp: '',
        paymentMethods: {
            mercadopago: true,
            transfer: true,
            cash: true
        }
    });

    useEffect(() => {
        if (isReady() && !isAdmin()) {
            router.push('/login');
        } else if (isReady() && isAdmin()) {
            fetchConfig();
        }
    }, [isReady, isAdmin, router]);

    const fetchConfig = async () => {
        try {
            const response = await contentAPI.getAll();
            if (response.success && Array.isArray(response.data)) {
                const found = response.data.find((c: any) => c.sectionKey === 'store_config');
                if (found) {
                    setExists(true);
                    if (found.content) {
                        try {
                            const parsed = JSON.parse(found.content);
                            setConfig(prev => ({
                                ...prev,
                                ...parsed,
                                paymentMethods: { ...prev.paymentMethods, ...(parsed.paymentMethods || {}) }
                            }));
                        } catch (e) {
                            console.error("Error parsing store config", e);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error loading config:', error);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Bug 4: Upload real de imagen de logo
    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validar tipo de archivo
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            alert('Solo se permiten imágenes JPG, PNG o WebP');
            return;
        }
        // Validar tamaño (máx 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('La imagen debe pesar menos de 5MB');
            return;
        }

        setUploading(true);
        try {
            const url = await adminAPI.uploadImage(file);
            setConfig(prev => ({ ...prev, logoUrl: url }));
        } catch (error: any) {
            console.error('Error uploading logo:', error);
            alert(error?.response?.data?.error || 'Error al subir la imagen. Intenta de nuevo.');
        } finally {
            setUploading(false);
            // Resetear el input para permitir subir el mismo archivo de nuevo
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                sectionKey: 'store_config',
                title: 'Configuración de la Tienda',
                content: JSON.stringify(config),
                imageUrl: config.logoUrl,
                displayOrder: 99,
                active: true
            };

            if (exists) {
                await contentAPI.update('store_config', payload);
            } else {
                await contentAPI.create(payload);
                setExists(true);
            }
            alert('✅ Configuración guardada exitosamente!');
        } catch (error: any) {
            console.error('Error saving:', error);
            alert('Error al guardar: ' + (error?.response?.data?.error || 'Revisá la consola.'));
        } finally {
            setSaving(false);
        }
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
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Configuración de la Tienda</h1>
                        <p className="text-gray-600 mt-2">Gestiona la identidad, contacto y redes sociales</p>
                    </div>
                    <Link
                        href="/admin"
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        ← Volver al Panel
                    </Link>
                </div>

                <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">

                    {/* ── Identidad / Logo ── */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Identidad</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de la Tienda</label>
                                <input
                                    type="text"
                                    value={config.storeName}
                                    onChange={(e) => setConfig({ ...config, storeName: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                                />
                            </div>

                            {/* ✅ Bug 4: Upload real + preview */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Logo de la Tienda</label>

                                {/* Preview actual */}
                                {config.logoUrl && (
                                    <div className="mb-3 p-2 border rounded-lg bg-gray-50 flex items-center gap-3">
                                        <div className="relative w-16 h-16 rounded overflow-hidden flex-shrink-0">
                                            <Image
                                                src={config.logoUrl}
                                                alt="Logo actual"
                                                fill
                                                className="object-contain"
                                                unoptimized
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-500 truncate">Logo actual</p>
                                            <p className="text-xs text-blue-500 truncate">{config.logoUrl}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Botón de subida */}
                                <div className="flex gap-2">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleLogoUpload}
                                        className="hidden"
                                        id="logo-upload"
                                    />
                                    <label
                                        htmlFor="logo-upload"
                                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-pink-300 rounded-lg cursor-pointer hover:bg-pink-50 transition-colors text-sm font-medium text-pink-600 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {uploading ? (
                                            <>
                                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                                Subiendo...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                Subir imagen (JPG, PNG, WebP · máx 5MB)
                                            </>
                                        )}
                                    </label>
                                </div>

                                {/* URL manual como fallback */}
                                <input
                                    type="text"
                                    placeholder="O pegá una URL directamente..."
                                    value={config.logoUrl}
                                    onChange={(e) => setConfig({ ...config, logoUrl: e.target.value })}
                                    className="mt-2 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none text-sm"
                                />
                            </div>
                        </div>
                    </section>

                    {/* ── Contacto ── */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Contacto</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                <input
                                    type="email"
                                    value={config.email}
                                    onChange={(e) => setConfig({ ...config, email: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono / WhatsApp</label>
                                <input
                                    type="text"
                                    value={config.phone}
                                    onChange={(e) => setConfig({ ...config, phone: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                                <input
                                    type="text"
                                    value={config.address}
                                    onChange={(e) => setConfig({ ...config, address: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                                />
                            </div>
                        </div>
                    </section>

                    {/* ── Redes Sociales ── */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Redes Sociales</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Instagram (URL)</label>
                                <input
                                    type="text"
                                    value={config.instagram}
                                    onChange={(e) => setConfig({ ...config, instagram: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp (Link)</label>
                                <input
                                    type="text"
                                    value={config.whatsapp}
                                    onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                                />
                            </div>
                        </div>
                    </section>

                    {/* ── Métodos de Pago ── */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Métodos de Pago</h2>
                        <div className="space-y-4">
                            {[
                                { key: 'mercadopago', label: 'MercadoPago' },
                                { key: 'transfer', label: 'Transferencia Bancaria' },
                                { key: 'cash', label: 'Efectivo / Contraentrega' },
                            ].map(({ key, label }) => (
                                <div key={key} className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id={`pm-${key}`}
                                        checked={config.paymentMethods[key as keyof typeof config.paymentMethods] ?? true}
                                        onChange={(e) => setConfig({
                                            ...config,
                                            paymentMethods: { ...config.paymentMethods, [key]: e.target.checked }
                                        })}
                                        className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500"
                                    />
                                    <label htmlFor={`pm-${key}`} className="text-gray-700">{label}</label>
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="pt-6">
                        <button
                            onClick={handleSave}
                            disabled={saving || uploading}
                            className="w-full md:w-auto px-8 py-3 bg-pink-600 text-white font-semibold rounded-lg hover:bg-pink-700 shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? 'Guardando...' : '💾 Guardar Configuración'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
