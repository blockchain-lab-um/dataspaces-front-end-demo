"use client";

import Link from "next/link";
import { Hammer, AlertCircle, FileEdit, Book, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const isProvider: boolean = process.env.NEXT_PUBLIC_IS_PROVIDER?.toLowerCase() === "true";

export default function Navbar() {
  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto px-4 py-3 flex items-center gap-6">
        <span className="text-xl font-semibold mr-4">
          {isProvider ? "Provider" : "Consumer"}
        </span>
        {isProvider && (
          <>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Hammer className="h-4 w-4" />
              <span className="text-sm font-medium">Management</span>
            </div>
            <Link href="/management/policies">
              <Button variant="ghost" size="sm" className="gap-2">
                <AlertCircle className="h-4 w-4" />
                Policies
              </Button>
            </Link>
            <Link href="/management/assets">
              <Button variant="ghost" size="sm" className="gap-2">
                <FileEdit className="h-4 w-4" />
                Assets
              </Button>
            </Link>
          </>
        )}
        <Link href="/dataspace-catalog">
          <Button variant="ghost" size="sm" className="gap-2">
            <Book className="h-4 w-4" />
            Dataspace catalog
          </Button>
        </Link>
        <Link href="/contract-negotiations">
          <Button variant="ghost" size="sm" className="gap-2">
            <FileCheck className="h-4 w-4" />
            Contract negotiations
          </Button>
        </Link>
      </div>
    </nav>
  );
}

