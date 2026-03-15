'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { contentAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

export default function AdminContentPage() {
    const router = useRouter();
    const { isAdmin, isReady } = useAuthStore();
    const [contentSections, setContentSections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingSection, setEditingSection] = useState<any>(null);
    const [showNewForm, setShowNewForm] = useState(false);
    const [formData, setFormData] = useState({
        sectionKey: '',
        title: '',
        content: '',
        imageUrl: '',
        displayOrder: '0',
    });

    useEffect(() => {
        if (isReady() && !isAdmin()) {
            router.push('/login');
        } else if (isReady() && isAdmin()) {
            fetchContent();
        }
    }, [isReady, isAdmin, router]);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const response = await contentAPI.getAll();
            if (response.success && Array.isArray(response.data)) {
                setContentSections(response.data);
            } else {
                setContentSections([]);
            }
        } catch (error: any) {
            console.error('Error al cargar contenido:', error);
            toast.error('Error al cargar contenido');
            setContentSections([]);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({ sectionKey: '', title: '', content: '', imageUrl: '', displayOrder: '0' });
        setEditingSection(null);
        setShowNewForm(false);
    };

    const handleEdit = (section: any) => {
        setShowNewForm(false);
        setEditingSection(section);
        setFormData({
            sectionKey: section.sectionKey || '',
            title: section.title,
            content: section.content || '',
            imageUrl: section.imageUrl || '',
            displayOrder: section.displayOrder?.toString() || '0',
        });
    };

    const handleSave = async () => {
        if (!formData.title.trim()) {
            toast.error('El título es obligatorio');
            return;
        }

        try {
            setSaving(true);

            if (showNewForm) {
                if (!formData.sectionKey.trim()) {
                    toast.error('La clave de sección es obligatoria');
                    setSaving(false);
                    return;
                }
                await contentAPI.create({
                    sectionKey: formData.sectionKey,
                    title: formData.title,
                    content: formData.content,
                    imageUrl: formData.imageUrl || null,
                    displayOrder: parseInt(formData.displayOrder) || 0,
                    active: true,
                });
                toast.success('Sección creada correctamente');
            } else if (editingSection) {
                await contentAPI.update(editingSection.sectionKey, {
                    title: formData.title,
                    content: formData.content,
                    imageUrl: formData.imageUrl || null,
                    displayOrder: parseInt(formData.displayOrder) || 0,
                });
                toast.success('Contenido actualizado correctamente');
            }

            resetForm();
            await fetchContent();
        } catch (error: any) {
            console.error('Error al guardar contenido:', error);
            toast.error(error.response?.data?.error || 'Error al guardar contenido');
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
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Gestión de Contenido</h1>
                        <p className="text-gray-600 mt-2">Edita &ldquo;Sobre Nosotros&rdquo; y otras secciones</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => { resetForm(); setShowNewForm(true); }}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            + Nueva Sección
                        </button>
                        <Link
                            href="/admin"
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                            ← Volver al Panel
                        </Link>
                    </div>
                </div>

                {/* New Section Form */}
                {showNewForm && (
                    <div className="bg-white rounded-lg shadow p-6 mb-6 border-2 border-green-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Nueva Sección de Contenido</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Clave (ej: about_us_intro)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.sectionKey}
                                        onChange={(e) => setFormData({ ...formData, sectionKey: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                        placeholder="clave_unica"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Orden de visualización
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.displayOrder}
                                        onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Contenido</label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    rows={6}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">URL de Imagen (opcional)</label>
                                <input
                                    type="text"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Creando...' : 'Crear Sección'}
                                </button>
                                <button
                                    onClick={resetForm}
                                    disabled={saving}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {contentSections.length === 0 && !showNewForm && (
                    <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                        No hay secciones de contenido configuradas.
                    </div>
                )}

                <div className="grid gap-6">
                    {contentSections.map((section) => (
                        <div key={section.id} className="bg-white rounded-lg shadow p-6">
                            {editingSection?.id === section.id ? (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                                            <input
                                                type="text"
                                                value={formData.title}
                                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Orden</label>
                                            <input
                                                type="number"
                                                value={formData.displayOrder}
                                                onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Contenido</label>
                                        <textarea
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                            rows={6}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">URL de Imagen (opcional)</label>
                                        <input
                                            type="text"
                                            value={formData.imageUrl}
                                            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50"
                                        >
                                            {saving ? 'Guardando...' : 'Guardar'}
                                        </button>
                                        <button
                                            onClick={resetForm}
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
                                            <h3 className="text-xl font-semibold text-gray-900">{section.title}</h3>
                                            <p className="text-sm text-gray-500 mt-1">Clave: {section.sectionKey} · Orden: {section.displayOrder}</p>
                                        </div>
                                        <button
                                            onClick={() => handleEdit(section)}
                                            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                                        >
                                            Editar
                                        </button>
                                    </div>
                                    <p className="text-gray-700 whitespace-pre-wrap">{section.content}</p>
                                    {section.imageUrl && (
                                        <div className="mt-4">
                                            <img
                                                src={section.imageUrl}
                                                alt={section.title}
                                                className="max-w-md rounded-lg shadow-sm"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
