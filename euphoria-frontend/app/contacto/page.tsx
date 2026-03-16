'use client'

import { useEffect, useState } from 'react'
import { contentAPI, contactAPI } from '@/lib/api'
import { toast } from 'react-hot-toast'

interface ContactForm {
  name: string
  email: string
  subject: string
  message: string
}

export default function ContactoPage() {
  const [config, setConfig] = useState<any>(null)
  const [formData, setFormData] = useState<ContactForm>({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadConfig() {
      try {
        const response = await contentAPI.getByKey('store_config')
        if (response.success && response.data && response.data.content) {
          try {
            setConfig(JSON.parse(response.data.content))
          } catch (e) { }
        }
      } catch (error) {
        console.error("Error loading config", error)
      }
    }
    loadConfig()
  }, [])

  const defaultConfig = {
    email: "info@euphoria-underwear.com",
    phone: "+54 9 11 1234-5678",
    address: "Buenos Aires, Argentina"
  }

  const display = config || defaultConfig

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Por favor completá todos los campos obligatorios')
      return
    }

    setLoading(true)
    try {
      const response = await contactAPI.sendMessage(formData)
      if (response.success) {
        toast.success('Mensaje enviado correctamente. ¡Te responderemos pronto!')
        setFormData({ name: '', email: '', subject: '', message: '' })
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al enviar el mensaje')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="bg-gray-50 min-h-screen py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="md:flex">
            {/* Contact Info */}
            <div className="md:w-1/3 bg-pink-600 p-12 text-white">
              <h2 className="text-3xl font-bold mb-8">Hablemos</h2>
              <p className="text-pink-100 mb-12">
                Estamos aquí para ayudarte. Escribinos y te responderemos a la brevedad.
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="break-all">{display.email}</span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <span>{display.phone}</span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <span>{display.address}</span>
                </div>
              </div>

              {/* Socials Link */}
              {(display.instagram || display.whatsapp) && (
                <div className="mt-12 pt-8 border-t border-pink-500">
                  <p className="mb-4 font-semibold">Síguenos</p>
                  <div className="flex gap-4">
                    {display.instagram && (
                      <a href={display.instagram} target="_blank" rel="noopener noreferrer" className="text-white hover:text-pink-200">
                        Instagram
                      </a>
                    )}
                    {display.whatsapp && (
                      <a href={display.whatsapp} target="_blank" rel="noopener noreferrer" className="text-white hover:text-pink-200">
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Contact Form */}
            <div className="md:w-2/3 p-12">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                    <input 
                      type="text" 
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full border-gray-200 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-500 transition-all outline-none" 
                      placeholder="Tu nombre" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input 
                      type="email" 
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full border-gray-200 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-500 transition-all outline-none" 
                      placeholder="tu@email.com" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Asunto</label>
                  <input 
                    type="text" 
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full border-gray-200 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-500 transition-all outline-none" 
                    placeholder="¿En qué podemos ayudarte?" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mensaje *</label>
                  <textarea 
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={4} 
                    className="w-full border-gray-200 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-500 transition-all outline-none" 
                    placeholder="Escribí tu mensaje aquí..."
                  ></textarea>
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-pink-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-pink-700 transition-all shadow-lg shadow-pink-200 w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enviando...' : 'Enviar Mensaje'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
