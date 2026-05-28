"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, DollarSign, FileText, TrendingUp } from "lucide-react";

interface DashboardData {
  streamerCount: number;
  todaySchedules: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    streamer: { name: string };
  }[];
  totalRevenue: number;
  activeContractCount: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const cards = [
    {
      title: "主播总数",
      value: data?.streamerCount ?? "-",
      icon: Users,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "今日排班",
      value: data?.todaySchedules.length ?? "-",
      icon: Calendar,
      color: "text-green-600 bg-green-100",
    },
    {
      title: "累计收入",
      value: data ? `¥${data.totalRevenue.toLocaleString()}` : "-",
      icon: DollarSign,
      color: "text-yellow-600 bg-yellow-100",
    },
    {
      title: "有效合同",
      value: data?.activeContractCount ?? "-",
      icon: FileText,
      color: "text-purple-600 bg-purple-100",
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">仪表盘</h1>
        <p className="text-muted-foreground">主播管理数据概览</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${card.color}`}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {data && data.todaySchedules.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              今日排班
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.todaySchedules.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium">{s.streamer.name}</p>
                    <p className="text-sm text-muted-foreground">{s.title}</p>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {s.startTime} - {s.endTime}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
