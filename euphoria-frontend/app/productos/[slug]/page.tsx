import { Metadata } from 'next'
import ProductDetailClient from './ProductDetailClient'

interface Props {
  params: Promise<{ slug: string }> // ✅ Next.js 14+ usa Promise
}

// ✅ CORREGIDO: awaitar params
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params // ✅ Importante en Next.js 14+

  return {
    title: `${resolvedParams.slug} | Euphoria Underwear`,
    description: 'Producto de Euphoria Underwear',
  }
}

// ✅ CORREGIDO: awaitar params
export default async function ProductDetailPage({ params }: Props) {
  const resolvedParams = await params // ✅ Importante en Next.js 14+

  return <ProductDetailClient slug={resolvedParams.slug} />
}