"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ContractForm } from "@/components/contract-form";

export default function EditContractPage() {
  const params = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/contracts/${params.id}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <div className="p-4 md:p-6 text-center text-muted-foreground">加载中...</div>;
  }

  if (!data) {
    return <div className="p-4 md:p-6 text-center text-muted-foreground">合同未找到</div>;
  }

  return <ContractForm initialData={data} />;
}
