"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { AuthGuard } from "@/components/AuthGuard";
import { calculateCommission, getPlatformFeeRate } from "@/lib/commission";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function DeveloperUpload() {
  return (
    <AuthGuard>
      <DeveloperUploadContent />
    </AuthGuard>
  );
}

function DeveloperUploadContent() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [developerTier, setDeveloperTier] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    description: "",
    price: "",
  });

  // 在组件挂载时获取开发者信息
  useEffect(() => {
    fetch("/api/developer")
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setDeveloperTier(data.data.tier);
        }
      })
      .catch(() => {});
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.name.endsWith(".openclawsync")) {
        setFile(selected);
      } else {
        alert("请上传 .openclawsync 格式的文件");
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      if (dropped.name.endsWith(".openclawsync")) {
        setFile(dropped);
      } else {
        alert("请上传 .openclawsync 格式的文件");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      alert("请填写所有必填项");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      let packageFileUrl: string | null = null;

      // 先上传文件
      if (file) {
        setUploadProgress(10);
        const uploadFormData = new FormData();
        uploadFormData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: uploadFormData,
        });

        setUploadProgress(60);

        const uploadJson = await uploadRes.json();
        if (!uploadJson.success) {
          setError(uploadJson.error || "文件上传失败");
          setUploading(false);
          return;
        }

        packageFileUrl = uploadJson.data.url;
        setUploadProgress(80);
      }

      // 再创建产品
      const slug = slugify(formData.name);
      const priceFen = Math.floor(parseFloat(formData.price) * 100);

      setUploadProgress(90);

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          slug,
          tagline: formData.tagline || formData.name,
          description: formData.description || formData.tagline,
          price: priceFen,
          version: "1.0",
          status: "DRAFT",
          packageFileUrl,
        }),
      });

      setUploadProgress(100);

      const json = await res.json();

      if (json.success) {
        alert("系统包上传成功！等待审核后即可发布。");
        router.push("/developer");
      } else {
        setError(json.error || "上传失败");
      }
    } catch (err) {
      setError("网络错误，请稍后重试");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const priceFen = formData.price ? Math.floor(parseFloat(formData.price) * 100) : 0;
  const { platformFee, developerShare: yourEarnings } = calculateCommission(priceFen, developerTier);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-between h-14">
            <Link href="/developer" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">OC</span>
              </div>
              <span className="font-semibold text-lg tracking-tight">开发者中心</span>
            </Link>
            <Link href="/developer">
              <Button variant="ghost" size="sm">取消</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-12 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-semibold text-gray-900 mb-3">
            上传系统包
          </h1>
          <p className="text-lg text-gray-500">
            创建并发布你的 AI 团队系统包，开始销售
          </p>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6">
            {error}
          </div>
        </div>
      )}

      {/* Form */}
      <section className="px-6 pb-24">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: File Upload */}
            <Card className="border-0 shadow-lg shadow-gray-100/50 rounded-3xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">1</span>
                  <h2 className="text-xl font-semibold text-gray-900">上传系统包文件</h2>
                </div>

                <div
                  className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
                    dragOver
                      ? "border-orange-400 bg-orange-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    accept=".openclawsync"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    {file ? (
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center">
                          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{file.name}</p>
                          <p className="text-sm text-gray-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <span className="text-sm text-orange-500 hover:underline">点击更换文件</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                        </div>
                        <p className="font-semibold text-gray-900 text-lg mb-2">
                          拖拽文件到此处，或点击上传
                        </p>
                        <p className="text-sm text-gray-500">支持 .openclawsync 格式文件</p>
                      </>
                    )}
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Basic Info */}
            <Card className="border-0 shadow-lg shadow-gray-100/50 rounded-3xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">2</span>
                  <h2 className="text-xl font-semibold text-gray-900">基本信息</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-base font-medium text-gray-700">
                      系统包名称 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      placeholder="例如：短视频制作全家桶"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-2 h-12 rounded-xl text-base"
                      maxLength={100}
                    />
                    <p className="text-xs text-gray-400 mt-1">{formData.name.length}/100</p>
                  </div>

                  <div>
                    <Label htmlFor="tagline" className="text-base font-medium text-gray-700">
                      简短描述 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="tagline"
                      placeholder="一句话描述系统包的核心功能"
                      value={formData.tagline}
                      onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                      className="mt-2 h-12 rounded-xl text-base"
                      maxLength={200}
                    />
                    <p className="text-xs text-gray-400 mt-1">{formData.tagline.length}/200</p>
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-base font-medium text-gray-700">
                      详细介绍 <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="详细描述系统包的功能、适用场景、使用方法等..."
                      rows={5}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="mt-2 rounded-xl text-base resize-none"
                      maxLength={5000}
                    />
                    <p className="text-xs text-gray-400 mt-1">{formData.description.length}/5000</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Pricing */}
            <Card className="border-0 shadow-lg shadow-gray-100/50 rounded-3xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">3</span>
                  <h2 className="text-xl font-semibold text-gray-900">定价</h2>
                </div>

                <div className="bg-gray-50 rounded-2xl p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <Label htmlFor="price" className="text-base font-medium text-gray-700 whitespace-nowrap">
                      售价 (元) <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 text-lg">¥</span>
                      <Input
                        id="price"
                        type="number"
                        placeholder="99"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-32 h-12 rounded-xl text-lg font-semibold text-center"
                      />
                    </div>
                  </div>

                  {formData.price && (
                    <div className="border-t border-gray-200 pt-6 space-y-3">
                      <div className="flex justify-between text-gray-600">
                        <span>你的定价</span>
                        <span className="font-medium">¥{formData.price}</span>
                      </div>
                      <div className="flex justify-between text-red-500">
                        <span>平台服务费 ({Math.round(getPlatformFeeRate(developerTier) * 100)}%)</span>
                        <span>- ¥{(platformFee / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-green-600 font-semibold text-lg pt-3 border-t border-gray-200">
                        <span>你的收入</span>
                        <span>¥{(yourEarnings / 100).toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-500 mt-4">
                  平台收取每笔订单销售额的 {Math.round(getPlatformFeeRate(developerTier) * 100)}% 作为服务费，用于支付通道费、服务器维护等
                </p>
              </CardContent>
            </Card>

            {/* Upload Progress */}
            {uploading && uploadProgress > 0 && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">
                      {uploadProgress < 60 ? "正在上传文件..." : uploadProgress < 90 ? "正在创建产品..." : "即将完成..."}
                    </span>
                    <span className="text-sm font-medium text-orange-500">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <div className="flex items-center justify-end gap-4 pt-4">
              <Link href="/developer">
                <Button variant="outline" type="button" className="h-12 px-8 rounded-full">
                  取消
                </Button>
              </Link>
              <Button
                type="submit"
                className="h-12 px-8 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-full"
                disabled={uploading}
              >
                {uploading ? "上传中..." : "提交审核"}
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-6">
        <div className="max-w-4xl mx-auto text-center text-sm">
          <p>&copy; 2026 OpenClaw Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
