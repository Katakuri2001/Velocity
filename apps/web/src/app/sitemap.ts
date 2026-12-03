import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://velocity.showroom'

  const staticRoutes = [
    '',
    '/inventory',
    '/compare',
    '/favorites',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  // Fetch actual vehicle data for dynamic routes
  let vehicleRoutes: MetadataRoute.Sitemap = []
  let categoryRoutes: MetadataRoute.Sitemap = []

  try {
    const [vehiclesRes, categoriesRes] = await Promise.all([
      fetch(`${baseUrl}/api/vehicles?limit=1000`, { cache: 'no-store' }),
      fetch(`${baseUrl}/api/categories?limit=1000`, { cache: 'no-store' }),
    ])

    if (vehiclesRes.ok) {
      const vehiclesData = await vehiclesRes.json()
      vehicleRoutes = (vehiclesData.vehicles || []).map((v: any) => ({
        url: `${baseUrl}/inventory/${v.slug}`,
        lastModified: new Date(v.updated_at || new Date()).toISOString(),
        changeFrequency: 'weekly' as const,
        priority: 0.9,
      }))
    }

    if (categoriesRes.ok) {
      const categoriesData = await categoriesRes.json()
      categoryRoutes = (categoriesData.categories || []).map((c: any) => ({
        url: `${baseUrl}/category/${c.slug}`,
        lastModified: new Date(c.updated_at || new Date()).toISOString(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
    }
  } catch {
    // If fetch fails (e.g., during build without DB), return static routes only
  }

  return [...staticRoutes, ...vehicleRoutes, ...categoryRoutes]
}
