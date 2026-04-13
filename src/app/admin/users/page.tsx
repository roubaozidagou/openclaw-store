"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/products";

const mockUsers = [
  { id: "1", email: "user@example.com", nickname: "张三", orders: 5, totalSpent: 49700, isDeveloper: false, createdAt: "2026-03-15" },
  { id: "2", email: "dev@studio.com", nickname: "李四", orders: 12, totalSpent: 128700, isDeveloper: true, developerStore: "极客工作室", createdAt: "2026-03-10" },
  { id: "3", email: "new@user.com", nickname: "王五", orders: 1, totalSpent: 9900, isDeveloper: false, createdAt: "2026-04-08" },
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");

  const filteredUsers = mockUsers.filter(user =>
    user.email.includes(search) || (user.nickname && user.nickname.includes(search)) || (user.developerStore && user.developerStore.includes(search))
  );

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">用户管理</h1>
          <p className="text-gray-500 mt-1 text-sm">查看和管理所有用户</p>
        </div>
        <div className="text-sm text-gray-400">
          共 {filteredUsers.length} 位用户
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <Input
          placeholder="搜索邮箱、昵称、店铺..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs rounded-xl"
        />
      </div>

      {/* Users Table */}
      <Card className="border-0 shadow-sm rounded-2xl overflow-x-auto">
        <CardContent className="p-0 min-w-[600px]">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-gray-400 border-b">
                <th className="p-6 font-medium">用户</th>
                <th className="p-6 font-medium">订单数</th>
                <th className="p-6 font-medium">累计消费</th>
                <th className="p-6 font-medium">身份</th>
                <th className="p-6 font-medium">注册时间</th>
                <th className="p-6 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-lg">{user.nickname?.[0] || user.email[0].toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.nickname || "未设置昵称"}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-gray-600">{user.orders}</td>
                  <td className="p-6 font-medium text-gray-900">{formatPrice(user.totalSpent)}</td>
                  <td className="p-6">
                    {user.isDeveloper ? (
                      <Badge className="bg-purple-100 text-purple-700 border-0">
                        开发者 · {user.developerStore}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">普通用户</Badge>
                    )}
                  </td>
                  <td className="p-6 text-gray-400">{user.createdAt}</td>
                  <td className="p-6">
                    <Button size="sm" variant="ghost" className="text-gray-400">查看</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-gray-900">{mockUsers.length}</p>
            <p className="text-sm text-gray-500">总用户数</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-purple-600">{mockUsers.filter(u => u.isDeveloper).length}</p>
            <p className="text-sm text-gray-500">开发者数</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-green-600">
              {formatPrice(mockUsers.reduce((sum, u) => sum + u.totalSpent, 0))}
            </p>
            <p className="text-sm text-gray-500">总消费额</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
