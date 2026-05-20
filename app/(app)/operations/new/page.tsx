import { db } from "@/lib/googleSheets";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OperationForm } from "@/components/operations/OperationForm";
import { ProcedureForm } from "@/components/operations/ProcedureForm";
import { redirect } from "next/navigation";
import type { Operation, Procedure } from "@/types";

export default async function NewOperationPage() {
  const residents = await db.getResidents();

  return (
    <div>
      <PageHeader
        title="수술/시술 기록"
        backHref="/operations"
      />
      <Tabs defaultValue="operation">
        <TabsList className="w-full mb-5">
          <TabsTrigger value="operation" className="flex-1">수술</TabsTrigger>
          <TabsTrigger value="procedure" className="flex-1">시술</TabsTrigger>
        </TabsList>
        <TabsContent value="operation">
          <OperationForm
            residents={residents}
            onSubmit={async (data) => {
              "use server";
              await db.createOperation(data);
              redirect("/operations");
            }}
          />
        </TabsContent>
        <TabsContent value="procedure">
          <ProcedureForm
            residents={residents}
            onSubmit={async (data) => {
              "use server";
              await db.createProcedure(data);
              redirect("/operations");
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
