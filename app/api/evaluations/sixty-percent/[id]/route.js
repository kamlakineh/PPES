import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const body = await req.json();
    
    const evaluation = await prisma.sixtyPercentEvaluation.update({
      where: { id: parseInt(id) },
      data: {
        totalResult: body.totalResult,
      },
      include: {
        rows: true,
        user: {
          select: {
            id: true,
            name: true,
            directorate: true,
            team: true
          }
        }
      }
    });

    return NextResponse.json(evaluation);
  } catch (error) {
    console.error("Error updating sixty percent evaluation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

```

