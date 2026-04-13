import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { mockProducts, formatPrice } from "@/lib/products";

const colorMap: Record<string, string> = {
  "prod_001": "from-orange-500 to-red-500",
  "prod_002": "from-purple-500 to-pink-500",
  "prod_003": "from-blue-500 to-cyan-500",
};

const badgeMap: Record<string, string | null> = {
  "prod_001": "最受欢迎",
  "prod_002": null,
  "prod_003": null,
};

export function Products() {
  return (
    <section id="products" className="py-16 md:py-24 lg:py-32 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-6">
        {/* Section header */}
        <div className="text-center mb-10 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-gray-900 mb-3 md:mb-4">
            系统包商店
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-gray-500 max-w-xl mx-auto px-4">
            选择适合你的 AI 团队，一键导入，马上使用
          </p>
        </div>

        {/* Products grid - 1 col mobile, 3 col desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {mockProducts.map((product) => {
            const color = colorMap[product.id] || "from-orange-500 to-red-500";
            const badge = badgeMap[product.id];

            return (
              <Card key={product.id} className="relative overflow-hidden border-0 shadow-lg shadow-gray-200/50 rounded-2xl md:rounded-3xl">
                {/* Colored top border */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${color}`} />

                <CardContent className="p-5 sm:p-6 md:p-8">
                  {/* Badge */}
                  {badge && (
                    <Badge className={`mb-3 sm:mb-4 text-xs sm:text-sm bg-gradient-to-r ${color} text-white border-0`}>
                      {badge}
                    </Badge>
                  )}

                  {/* Product name */}
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">{product.tagline}</p>

                  {/* Price */}
                  <div className="mb-4 sm:mb-6">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl md:text-4xl font-semibold text-gray-900">{formatPrice(product.price)}</span>
                      <span className="text-base sm:text-lg text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">永久授权 · 一次购买 · 终身使用</p>
                  </div>

                  <Separator className="my-4 sm:my-6 hidden sm:block" />

                  {/* Features - hide on mobile, show on tablet+ */}
                  <ul className="hidden sm:space-y-3 mb-6 sm:mb-8">
                    {product.features.map((feature) => (
                      <li key={feature.title} className="flex items-center gap-3 text-sm text-gray-600">
                        <div className={`w-5 h-5 rounded-full bg-gradient-to-r ${color} flex items-center justify-center flex-shrink-0`}>
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        {feature.title}
                      </li>
                    ))}
                  </ul>

                  {/* CTA - stacked on mobile */}
                  <div className="space-y-2 sm:space-y-3">
                    <Link href={`/packages/${product.slug}`} className="block">
                      <Button variant="outline" className="w-full rounded-xl sm:rounded-xl h-11 sm:h-12 border-gray-200 text-sm sm:text-base">
                        了解更多
                      </Button>
                    </Link>
                    <Link href={`/packages/${product.slug}`} className="block">
                      <Button className={`w-full bg-gradient-to-r ${color} text-white hover:opacity-90 rounded-xl sm:rounded-xl h-11 sm:h-12 text-sm sm:text-base`}>
                        立即购买
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
