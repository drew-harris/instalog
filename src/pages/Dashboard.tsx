import { useNavigate } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authClient } from "@/utils/auth-client";
import {
  Atom,
  Result,
  useAtomSuspense,
  useAtomValue,
} from "@effect-atom/atom-react";
import { api } from "@/client";

const meAtom = Atom.make(api.me.get());

export function Dashboard() {
  const meResult = useAtomValue(meAtom);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authClient.signOut();

    navigate("/login");
  };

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
              <div className="flex flex-col gap-2 p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-semibold">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-medium">{user.name}</p>
                  </div>
                </div>
              </div>

              <div className="text-sm text-muted-foreground space-y-1">
                <p>
                  <span className="font-medium">User ID:</span> {user.id}
                </p>
                {user.role && (
                  <p>
                    <span className="font-medium">Role:</span> {user.role}
                  </p>
                )}
              </div>
            </>
          ))
          .render()}

        <Button variant="outline" onClick={handleLogout} className="w-full">
          Sign out
        </Button>
      </CardContent>
    </Card>
  );
}
