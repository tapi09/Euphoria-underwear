import { Metadata } from 'next'
import ProductDetailClient from './ProductDetailClient'
import { productAPI } from '@/lib/api'

interface Props {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const response = await productAPI.getBySlug(params.slug)
    const product = response.data

    return {
      title: product?.metaTitle || `${product?.name} | Euphoria Underwear`,
      description: product?.metaDescription || product?.description,
      openGraph: {
        title: product?.name,
        description: product?.description,
        images: [product?.mainImage || ''],
      },
    }
  } catch (error) {
    return {
      title: 'Producto | Euphoria Underwear',
    }
  }
}

export default function ProductDetailPage({ params }: Props) {
  return <ProductDetailClient slug={params.slug} />
}