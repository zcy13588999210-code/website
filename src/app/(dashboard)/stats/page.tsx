"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, TrendingUp, Users, DollarSign, Gift } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from "recharts";

interface LiveStat {
  id: string;
  date: string;
  platform: string | null;
  duration: number;
  peakViewers: number;
  avgViewers: number;
  revenue: number;
  gifts: number;
  newFollowers: number;
  notes: string | null;
  streamerId: string;
  streamer: { name: string; platform: string };
}

interface Streamer {
  id: string;
  name: string;
}

export default function StatsPage() {
  const [stats, setStats] = useState<LiveStat[]>([]);
  const [streamers, setStreamers] = useState<Streamer[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    date: "", streamerId: "", duration: 0, peakViewers: 0,
    avgViewers: 0, revenue: 0, gifts: 0, newFollowers: 0, notes: "",
  });

  const fetchStats = async () => {
    const res = await fetch("/api/stats");
    setStats(await res.json());
  };

  useEffect(() => {
    fetchStats();
    fetch("/api/streamers").then((r) => r.json()).then(setStreamers);
  }, []);

  const openAdd = () => {
    setEditId(null);
    setForm({ date: "", streamerId: "", duration: 0, peakViewers: 0, avgViewers: 0, revenue: 0, gifts: 0, newFollowers: 0, notes: "" });
    setDialogOpen(true);
  };

  const openEdit = (s: LiveStat) => {
    setEditId(s.id);
    setForm({ date: s.date, streamerId: s.streamerId, duration: s.duration, peakViewers: s.peakViewers, avgViewers: s.avgViewers, revenue: s.revenue, gifts: s.gifts, newFollowers: s.newFollowers, notes: s.notes || "" });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定删除？")) return;
    await fetch(`/api/stats/${id}`, { method: "DELETE" });
    toast.success("已删除");
    fetchStats();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editId ? `/api/stats/${editId}` : "/api/stats";
    const method = editId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      toast.success(editId ? "已更新" : "已添加");
      setDialogOpen(false);
      fetchStats();
    }
  };

  const chartData = [...stats]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30)
    .map((s) => ({
      date: s.date,
      revenue: s.revenue,
      viewers: s.avgViewers,
      name: s.streamer.name,
    }));

  const summaryCards = [
    { title: "总场次", value: stats.length, icon: TrendingUp, color: "text-blue-600 bg-blue-100" },
    { title: "累计收入", value: `¥${stats.reduce((t, s) => t + s.revenue, 0).toLocaleString()}`, icon: DollarSign, color: "text-green-600 bg-green-100" },
    { title: "平均观众", value: stats.length ? Math.round(stats.reduce((t, s) => t + s.avgViewers, 0) / stats.length).toLocaleString() : 0, icon: Users, color: "text-purple-600 bg-purple-100" },
    { title: "总礼物", value: stats.reduce((t, s) => t + s.gifts, 0).toLocaleString(), icon: Gift, color: "text-yellow-600 bg-yellow-100" },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">数据统计</h1>
          <p className="text-muted-foreground">直播数据记录与分析</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-1" />录入数据
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryCards.map((c) => (
          <Card key={c.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{c.title}</CardTitle>
              <div className={`p-2 rounded-lg ${c.color}`}><c.icon className="h-4 w-4" /></div>
            </CardHeader>
            <CardContent><p className="text-2xl font-bold">{c.value}</p></CardContent>
          </Card>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle>收入趋势 (最近30场)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#22c55e" name="收入 (¥)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>平均观众趋势</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="viewers" fill="#3b82f6" name="平均观众" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {stats.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">暂无数据，点击"录入数据"开始</div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>日期</TableHead>
                <TableHead>主播</TableHead>
                <TableHead className="hidden md:table-cell text-right">时长(min)</TableHead>
                <TableHead className="hidden md:table-cell text-right">峰值观众</TableHead>
                <TableHead className="text-right">收入</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.date}</TableCell>
                  <TableCell>
                    <span className="font-medium">{s.streamer.name}</span>
                    <p className="text-xs text-muted-foreground md:hidden">
                      {s.duration}min · 峰值{s.peakViewers}
                    </p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-right">{s.duration}</TableCell>
                  <TableCell className="hidden md:table-cell text-right">{s.peakViewers.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">¥{s.revenue.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? "编辑数据" : "录入直播数据"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="st-date">日期 *</Label>
              <Input id="st-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="st-streamer">主播 *</Label>
              <Select value={form.streamerId} onValueChange={(v) => setForm({ ...form, streamerId: v })}>
                <SelectTrigger id="st-streamer"><SelectValue placeholder="选择主播" /></SelectTrigger>
                <SelectContent>
                  {streamers.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="st-dur">直播时长(分钟)</Label>
                <Input id="st-dur" type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="st-peak">峰值观众</Label>
                <Input id="st-peak" type="number" value={form.peakViewers} onChange={(e) => setForm({ ...form, peakViewers: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="st-avg">平均观众</Label>
                <Input id="st-avg" type="number" value={form.avgViewers} onChange={(e) => setForm({ ...form, avgViewers: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="st-rev">收入 (¥) *</Label>
                <Input id="st-rev" type="number" step="0.01" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: Number(e.target.value) })} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="st-gift">礼物数</Label>
                <Input id="st-gift" type="number" value={form.gifts} onChange={(e) => setForm({ ...form, gifts: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="st-newfans">新增粉丝</Label>
                <Input id="st-newfans" type="number" value={form.newFollowers} onChange={(e) => setForm({ ...form, newFollowers: Number(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="st-notes">备注</Label>
              <Textarea id="st-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
            </div>
            <DialogFooter>
              <Button type="submit">保存</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
