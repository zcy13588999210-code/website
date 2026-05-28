"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, FileText, Calendar, DollarSign, ChevronRight } from "lucide-react";

interface Contract {
  id: string;
  title: string;
  type: string;
  startDate: string;
  endDate: string;
  revenueShare: number;
  baseSalary: number;
  status: string;
  streamer: { name: string };
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    fetch(`/api/contracts?${params}`)
      .then((r) => r.json())
      .then(setContracts);
  }, [filter]);

  const typeLabel = (t: string) => {
    const map: Record<string, string> = {
      exclusive: "独家签约", non_exclusive: "非独家", probation: "试用期", other: "其他",
    };
    return map[t] || t;
  };

  const statusVariant = (s: string) => {
    switch (s) {
      case "active": return "default" as const;
      case "expiring": return "secondary" as const;
      case "expired": return "outline" as const;
      default: return "secondary" as const;
    }
  };

  const statusLabel = (s: string) => {
    const map: Record<string, string> = { active: "有效", expiring: "即将到期", expired: "已过期" };
    return map[s] || s;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">合同管理</h1>
          <p className="text-muted-foreground">管理主播签约合同</p>
        </div>
        <Link href="/contracts/new">
          <Button>
            <Plus className="h-4 w-4 mr-1" />新建合同
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">筛选：</span>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="active">有效</SelectItem>
            <SelectItem value="expiring">即将到期</SelectItem>
            <SelectItem value="expired">已过期</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {contracts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          暂无合同，点击"新建合同"开始
        </div>
      ) : (
        <div className="grid gap-4">
          {contracts.map((c) => (
            <Link key={c.id} href={`/contracts/${c.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="p-2.5 rounded-lg bg-purple-100 text-purple-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{c.title}</span>
                      <Badge variant={statusVariant(c.status)}>
                        {statusLabel(c.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {c.streamer.name} · {typeLabel(c.type)}
                    </p>
                    <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {c.startDate} ~ {c.endDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        分成 {c.revenueShare}% {c.baseSalary > 0 ? `· 底薪 ¥${c.baseSalary.toLocaleString()}` : ""}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
