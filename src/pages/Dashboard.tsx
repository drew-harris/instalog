import { Card, CardContent } from "@/components/ui/card";
import { Atom, Result, useAtomValue } from "@effect-atom/atom-react";
import { api } from "@/client";

const meAtom = Atom.make(api.test.get());

export function Dashboard() {
  const meResult = useAtomValue(meAtom);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4">
        {Result.builder(meResult)
          .onError((error) => (
            <div className="text-sm text-red-500">
              Error fetching user data: {error.message}
            </div>
          ))
          .onWaiting(() => (
            <div className="text-sm text-muted-foreground">
              Loading user data...
            </div>
          ))
          .onSuccess((user) => (
            <>
              <pre className="text-sm text-muted-foreground">
                {JSON.stringify(user, null, 2)}
              </pre>
            </>
          ))
          .render()}
      </CardContent>
    </Card>
  );
}
