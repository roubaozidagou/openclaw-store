import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetailClient from "@/components/ProductDetailClient";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      name: true,
      tagline: true,
      coverImage: true,
    },
  });

  if (!product) {
    return {
      title: "产品未找到 - OpenClaw Store",
    };
  }

  return {
    title: `${product.name} - OpenClaw Store`,
    description: product.tagline,
    openGraph: {
      title: `${product.name} - OpenClaw Store`,
      description: product.tagline,
      ...(product.coverImage && {
        images: [{ url: product.coverImage }],
      }),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  // 验证产品存在，不存在则返回 404
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!product) {
    notFound();
  }

  return <ProductDetailClient />;
}
