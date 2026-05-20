// Preload route components for instant navigation
type PreloadableRoute = () => Promise<{ default: React.ComponentType<any> }>

const preloadedRoutes = new Set<PreloadableRoute>()

export function preloadRoute(routeLoader: PreloadableRoute) {
  // Only preload once
  if (preloadedRoutes.has(routeLoader)) {
    return
  }

  preloadedRoutes.add(routeLoader)
  routeLoader()
}

// Preload on link hover/focus for instant navigation
export function usePreloadOnHover(routeLoader: PreloadableRoute) {
  return {
    onMouseEnter: () => preloadRoute(routeLoader),
    onFocus: () => preloadRoute(routeLoader),
  }
}
