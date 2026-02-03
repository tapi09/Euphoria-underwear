'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminContentPage() {
    const router = useRouter();
    const [contentSections, setContentSections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingSection, setEditingSection] = useState<any>(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        imageUrl: '',
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('userRole');

        if (!token || userRole !== 'ADMIN') {
            router.push('/login');
            return;
        }

        fetchContent();
    }, [router]);

    const fetchContent = async () => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/content`);
            const data = await response.json();
            setContentSections(data.data || []);
        } catch (error) {
            console.error('Error al cargar contenido:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (section: any) => {
        setEditingSection(section);
        setFormData({
            title: section.title,
            content: section.content || '',
            imageUrl: section.imageUrl || '',
        });
    };

    const handleSave = async () => {
        if (!editingSection) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/content/admin/${editingSection.sectionKey}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify(formData),
                }
            );

            if (response.ok) {
                fetchContent();
                setEditingSection(null);
                setFormData({ title: '', content: '', imageUrl: '' });
            }
        } catch (error) {
            console.error('Error al guardar contenido:', error);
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
                        <h1 className="text-3xl font-bold text-gray-900">Gestión de Contenido</h1>
                        <p className="text-gray-600 mt-2">Edita el contenido de "Sobre Nosotros" y otras secciones</p>
                    </div>
                    <Link
                        href="/admin"
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                        ← Volver al Panel
                    </Link>
                </div>

                <div className="grid gap-6">
                    {contentSections.map((section) => (
                        <div key={section.id} className="bg-white rounded-lg shadow p-6">
                            {editingSection?.id === section.id ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Título
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Contenido
                                        </label>
                                        <textarea
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                            rows={6}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            URL de Imagen (opcional)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.imageUrl}
                                            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSave}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            Guardar
                                        </button>
                                        <button
                                            onClick={() => setEditingSection(null)}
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
                                            <h3 className="text-xl font-semibold text-gray-900">{section.title}</h3>
                                            <p className="text-sm text-gray-500 mt-1">Clave: {section.sectionKey}</p>
                                        </div>
                                        <button
                                            onClick={() => handleEdit(section)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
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
                                                className="max-w-md rounded-lg"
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
