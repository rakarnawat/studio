
import { Waves } from "lucide-react";
import Image from "next/image";
import { LoginClient } from "@/components/login-client";

export default function LoginPage() {
  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
             <div className="flex items-center justify-center gap-2">
                <Waves className="h-8 w-8 text-accent" />
                <h1 className="text-3xl font-bold font-headline text-primary">FinanceFlow</h1>
            </div>
            <p className="text-balance text-muted-foreground">
              Enter your credentials to access your account.
            </p>
          </div>
          <LoginClient />
        </div>
      </div>
      <div className="hidden bg-muted lg:block">
        <Image
          src="https://placehold.co/1080x1920.png"
          data-ai-hint="finance abstract"
          alt="Abstract finance background"
          width="1080"
          height="1920"
          className="h-full w-full object-cover dark:brightness-[0.3]"
        />
      </div>
    </div>
  );
}
