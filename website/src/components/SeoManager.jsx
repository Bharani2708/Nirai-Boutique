import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_URL = 'https://niraiboutique.in'
const DEFAULT_IMAGE = `${SITE_URL}/images/hero-jewelry.jpg`
const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
const NOINDEX_ROBOTS = 'noindex, nofollow'

const PATH_TO_CATEGORY = {
  '/bangles': 'Bangles & Bracelets',
  '/necklaces': 'Necklaces',
  '/rings': 'Rings',
  '/earrings': 'Earrings',
}

const CATEGORY_TO_PATH = {
  'Bangles & Bracelets': '/bangles',
  Necklaces: '/necklaces',
  Rings: '/rings',
  Earrings: '/earrings',
}

const CATEGORY_SEO = {
  'Bangles & Bracelets': {
    title: 'Handcrafted Gold Bangles & Bracelets Online India | Nirai Boutique',
    description:
      'Explore handcrafted 18k gold-plated cuffs, textured bangles, and festive stacking bracelets at Nirai Boutique with Pan-India parcel shipping.',
    image: `${SITE_URL}/images/prod-bangles-stack.jpg`,
  },
  Necklaces: {
    title: 'Indian Necklaces & Freshwater Pearl Chains Online | Nirai Boutique',
    description:
      'Shop handcrafted medallion necklaces, 18k gold pendant chains, and freshwater pearl collars from Nirai Boutique. Pan-India delivery.',
    image: `${SITE_URL}/images/prod-pearl-necklace.jpg`,
  },
  Rings: {
    title: 'Sculpted Gold Rings & Gemstone Solitaires India | Nirai Boutique',
    description:
      'Discover handcrafted signet rings and gemstone solitaire rings in 18k gold vermeil at Nirai Boutique with direct WhatsApp ordering.',
    image: `${SITE_URL}/images/prod-solitaire-ring.jpg`,
  },
  Earrings: {
    title: '18k Gold Drops & Freshwater Pearl Earrings India | Nirai Boutique',
    description:
      'Browse handcrafted Indian pearl studs and brushed gold drop earrings from Nirai Boutique, crafted by master karigars.',
    image: `${SITE_URL}/images/prod-gold-earrings.jpg`,
  },
}

const PRIVATE_ROUTES = {
  '/login': {
    title: 'Client Sign In | Nirai Boutique',
    description: 'Sign in or create your Nirai Boutique client account.',
  },
  '/profile': {
    title: 'My Profile | Nirai Boutique',
    description: 'Manage your Nirai Boutique profile and saved details.',
  },
  '/addresses': {
    title: 'Saved Delivery Addresses | Nirai Boutique',
    description: 'Manage saved parcel delivery addresses at Nirai Boutique.',
  },
  '/orders': {
    title: 'Order History & Parcel Tracking | Nirai Boutique',
    description: 'Track your Nirai Boutique jewellery orders and parcel bills.',
  },
}

function resolveProductImageUrl(product) {
  const raw = product?.image || ''
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  if (raw.startsWith('/')) return `${SITE_URL}${raw}`
  return CATEGORY_SEO[product?.category]?.image || DEFAULT_IMAGE
}

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export function SeoManager({ products = [] }) {
  const location = useLocation()

  useEffect(() => {
    const pathname = location.pathname
    const params = new URLSearchParams(location.search)
    const category = PATH_TO_CATEGORY[pathname] || params.get('category') || ''

    let title = 'Nirai Boutique — Handcrafted Indian Fine Jewellery | Bangles, Necklaces & Rings'
    let description =
      'Shop Nirai Boutique for handcrafted Indian fine jewellery — 18k gold-plated bangles, medallion necklaces, sculpted rings, and freshwater pearl earrings with Pan-India parcel delivery.'
    let robots = INDEX_ROBOTS
    let canonical = `${SITE_URL}/`
    let image = DEFAULT_IMAGE
    let isPublicIndexable = true

    if (PRIVATE_ROUTES[pathname]) {
      const priv = PRIVATE_ROUTES[pathname]
      title = priv.title
      description = priv.description
      robots = NOINDEX_ROBOTS
      canonical = `${SITE_URL}${pathname}`
      isPublicIndexable = false
    } else if (pathname === '/shop' || PATH_TO_CATEGORY[pathname]) {
      if (category && CATEGORY_SEO[category]) {
        const catSeo = CATEGORY_SEO[category]
        const catPath = CATEGORY_TO_PATH[category] || `/shop?category=${encodeURIComponent(category)}`
        title = catSeo.title
        description = catSeo.description
        image = catSeo.image
        canonical = `${SITE_URL}${catPath}`
      } else {
        title = 'Shop All Indian Fine Jewellery | Nirai Boutique'
        description =
          'Browse the complete Nirai Boutique jewellery catalog — handcrafted Indian bangles, necklaces, rings, and pearl earrings with direct WhatsApp order support.'
        canonical = `${SITE_URL}/shop`
      }
    }

    document.title = title
    upsertCanonical(canonical)
    upsertMeta('meta[name="description"]', 'name', 'description', description)
    upsertMeta('meta[name="robots"]', 'name', 'robots', robots)
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description)
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonical)
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', image)
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image)

    const existingScript = document.getElementById('nirai-dynamic-jsonld')
    if (!isPublicIndexable) {
      if (existingScript) existingScript.remove()
      return
    }

    const scopedProducts =
      category && category !== 'All'
        ? products.filter((p) => p.category === category)
        : products

    const breadcrumbs = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    ]
    if (pathname === '/shop' || PATH_TO_CATEGORY[pathname]) {
      breadcrumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Shop All Jewellery',
        item: `${SITE_URL}/shop`,
      })
      if (category && category !== 'All') {
        breadcrumbs.push({
          '@type': 'ListItem',
          position: 3,
          name: category,
          item: canonical,
        })
      }
    }

    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs,
      },
    ]

    if (scopedProducts.length > 0) {
      graph.push({
        '@type': 'ItemList',
        name: category ? `${category} — Nirai Boutique` : 'Nirai Boutique Fine Jewellery',
        numberOfItems: scopedProducts.length,
        itemListElement: scopedProducts.slice(0, 24).map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.name,
            description: product.description || product.subtitle,
            category: product.category,
            material: product.material,
            image: resolveProductImageUrl(product),
            brand: {
              '@type': 'Brand',
              name: 'Nirai Boutique',
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: Number(product.price),
              availability:
                Number(product.stock) > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              url: `${SITE_URL}${CATEGORY_TO_PATH[product.category] || '/shop'}`,
            },
          },
        })),
      })
    }

    let script = existingScript
    if (!script) {
      script = document.createElement('script')
      script.id = 'nirai-dynamic-jsonld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    })
  }, [location.pathname, location.search, products])

  return null
}
