"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { StreamerForm } from "@/components/streamer-form";

export default function EditStreamerPage() {
  const params = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/streamers/${params.id}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <div className="p-4 md:p-6 text-center text-muted-foreground">加载中...</div>;
  }

  if (!data) {
    return <div className="p-4 md:p-6 text-center text-muted-foreground">主播未找到</div>;
  }

  return <StreamerForm initialData={data} />;
}
