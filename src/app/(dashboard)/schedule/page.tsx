"use client";

import { useState, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { EventClickArg, DateSelectArg } from "@fullcalendar/core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface Streamer {
  id: string;
  name: string;
}

interface ScheduleEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  extendedProps: {
    streamer: { name: string; platform: string };
    notes?: string;
    streamerId: string;
    startTime: string;
    endTime: string;
    date: string;
  };
}

export default function SchedulePage() {
  const [streamers, setStreamers] = useState<Streamer[]>([]);
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [form, setForm] = useState({
    title: "",
    streamerId: "",
    date: "",
    startTime: "",
    endTime: "",
    notes: "",
  });

  const fetchEvents = useCallback(async () => {
    const res = await fetch("/api/schedules");
    const data = await res.json();
    const mapped = data.map((s: Record<string, unknown>) => ({
      id: s.id,
      title: `${s.streamer.name} - ${s.title}`,
      start: `${s.date}T${s.startTime}`,
      end: `${s.date}T${s.endTime}`,
      backgroundColor: getPlatformColor((s.streamer as { platform: string }).platform),
      borderColor: "transparent",
      extendedProps: {
        streamer: s.streamer,
        notes: s.notes,
        streamerId: s.streamerId,
        startTime: s.startTime,
        endTime: s.endTime,
        date: s.date,
      },
    }));
    setEvents(mapped);
  }, []);

  const fetchStreamers = async () => {
    const res = await fetch("/api/streamers");
    const data = await res.json();
    setStreamers(data);
  };

  useEffect(() => {
    fetchStreamers();
    fetchEvents();
  }, [fetchEvents]);

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      douyin: "#ff0050", kuaishou: "#ff4906", bilibili: "#fb7299",
      huya: "#ffb800", douyu: "#ff7f00", youtube: "#ff0000",
      twitch: "#9146ff",
    };
    return colors[platform] || "#6b7280";
  };

  const openNewDialog = (date?: string) => {
    setSelectedEvent(null);
    setForm({ title: "", streamerId: "", date: date || "", startTime: "", endTime: "", notes: "" });
    setDialogOpen(true);
  };

  const openEditDialog = (event: ScheduleEvent) => {
    setSelectedEvent(event);
    setForm({
      title: event.title.replace(`${event.extendedProps.streamer.name} - `, ""),
      streamerId: event.extendedProps.streamerId,
      date: event.extendedProps.date,
      startTime: event.extendedProps.startTime,
      endTime: event.extendedProps.endTime,
      notes: event.extendedProps.notes || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;
    await fetch(`/api/schedules/${selectedEvent.id}`, { method: "DELETE" });
    toast.success("排班已删除");
    setDialogOpen(false);
    fetchEvents();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      streamerId: form.streamerId,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      notes: form.notes,
    };

    if (selectedEvent) {
      await fetch(`/api/schedules/${selectedEvent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      toast.success("排班已更新");
    } else {
      await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      toast.success("排班已添加");
    }

    setDialogOpen(false);
    fetchEvents();
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    const date = selectInfo.startStr.slice(0, 10);
    const startTime = selectInfo.startStr.slice(11, 16);
    const endTime = selectInfo.endStr.slice(11, 16);
    setSelectedEvent(null);
    setForm({
      title: "",
      streamerId: "",
      date,
      startTime: startTime || "20:00",
      endTime: endTime || "22:00",
      notes: "",
    });
    setDialogOpen(true);
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event as unknown as ScheduleEvent;
    openEditDialog(event);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">排班日历</h1>
          <p className="text-muted-foreground">管理主播直播排班</p>
        </div>
        <Button onClick={() => openNewDialog()}>
          <Plus className="h-4 w-4 mr-1" />
          新增排班
        </Button>
      </div>

      <div className="bg-card rounded-lg border p-2 md:p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          buttonText={{ today: "今天", month: "月", week: "周", day: "日" }}
          locale="zh-cn"
          height="auto"
          selectable
          selectMirror
          events={events}
          select={handleDateSelect}
          eventClick={handleEventClick}
          editable
          dayMaxEvents={3}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedEvent ? "编辑排班" : "新增排班"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="s-title">标题 *</Label>
              <Input
                id="s-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="例如：王者荣耀直播"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="s-streamer">主播 *</Label>
              <Select
                value={form.streamerId}
                onValueChange={(v) => setForm({ ...form, streamerId: v })}
              >
                <SelectTrigger id="s-streamer">
                  <SelectValue placeholder="选择主播" />
                </SelectTrigger>
                <SelectContent>
                  {streamers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="s-date">日期 *</Label>
              <Input
                id="s-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="s-start">开始时间 *</Label>
                <Input
                  id="s-start"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-end">结束时间 *</Label>
                <Input
                  id="s-end"
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="s-notes">备注</Label>
              <Textarea
                id="s-notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
              />
            </div>

            <DialogFooter className="gap-2">
              {selectedEvent && (
                <Button type="button" variant="destructive" onClick={handleDelete}>
                  删除
                </Button>
              )}
              <Button type="submit">保存</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
