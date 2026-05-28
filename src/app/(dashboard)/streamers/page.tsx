"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Streamer {
  id: string;
  name: string;
  platform: string;
  avatar: string | null;
  followers: number;
  status: string;
  createdAt: string;
}

export default function StreamersPage() {
  const router = useRouter();
  const [streamers, setStreamers] = useState<Streamer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchStreamers = () => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    fetch(`/api/streamers?${params}`)
      .then((r) => r.json())
      .then(setStreamers)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStreamers(); }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm("确定删除该主播？相关排班、数据、合同也会一并删除。")) return;
    const res = await fetch(`/api/streamers/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("已删除");
      fetchStreamers();
    }
  };

  const platformLabel = (p: string) => {
    const map: Record<string, string> = {
      douyin: "抖音", kuaishou: "快手", bilibili: "B站", huya: "虎牙",
      douyu: "斗鱼", youtube: "YouTube", twitch: "Twitch", other: "其他",
    };
    return map[p] || p;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">主播管理</h1>
          <p className="text-muted-foreground">管理你的所有主播信息</p>
        </div>
        <Link href="/streamers/new">
          <Button>
            <Plus className="h-4 w-4 mr-1" />
            添加主播
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="搜索主播名称或平台..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <p className="text-muted-foreground text-center py-8">加载中...</p>
      ) : streamers.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">还没有添加主播</p>
          <Link href="/streamers/new">
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-1" />
              添加第一个主播
            </Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>主播</TableHead>
                <TableHead className="hidden md:table-cell">平台</TableHead>
                <TableHead className="hidden md:table-cell text-right">粉丝数</TableHead>
                <TableHead className="hidden md:table-cell">状态</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {streamers.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback>{s.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <Link
                          href={`/streamers/${s.id}`}
                          className="font-medium hover:underline"
                        >
                          {s.name}
                        </Link>
                        <p className="text-xs text-muted-foreground md:hidden">
                          {platformLabel(s.platform)} · {s.followers.toLocaleString()} 粉丝
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {platformLabel(s.platform)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-right">
                    {s.followers.toLocaleString()}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant={s.status === "active" ? "default" : "secondary"}>
                      {s.status === "active" ? "活跃" : "停播"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/streamers/${s.id}`)}>
                          <Pencil className="h-4 w-4 mr-2" />编辑
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(s.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />删除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
