import { useState } from "react";
import { useListUsers } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, ChevronRight } from "lucide-react";
import { formatUGX, formatRelativeTime } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";

export default function UsersList() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading } = useListUsers({ 
    search: debouncedSearch || undefined,
    limit: 50 
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Customers</h2>
          <p className="text-muted-foreground mt-1">Manage rider accounts and balances.</p>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search name or phone..."
            className="pl-9 bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="border rounded-md bg-white flex-1 flex flex-col min-h-0 overflow-hidden shadow-sm">
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Rides</TableHead>
                <TableHead>Last Seen</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-[200px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-[40px] ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((user) => (
                  <TableRow key={user.id} className="group cursor-pointer hover:bg-slate-50">
                    <TableCell>
                      <Link href={`/users/${user.id}`} className="flex items-center gap-3 w-full">
                        <Avatar className="h-10 w-10 border border-slate-200">
                          <AvatarImage src={user.avatarUrl || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary font-medium">
                            {user.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-slate-900 group-hover:text-primary transition-colors">
                            {user.name}
                          </div>
                          {user.email && (
                            <div className="text-xs text-muted-foreground">{user.email}</div>
                          )}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/users/${user.id}`} className="block w-full font-mono text-sm">
                        {user.phone}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/users/${user.id}`} className="block w-full">
                        <Badge variant={user.status === 'active' ? 'active' : 'suspended'}>
                          {user.status}
                        </Badge>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/users/${user.id}`} className="block w-full font-medium">
                        {user.totalRides}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/users/${user.id}`} className="block w-full text-muted-foreground text-sm">
                        {formatRelativeTime(user.lastSeen || user.createdAt)}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/users/${user.id}`} className="inline-flex items-center justify-center p-2 rounded-full hover:bg-slate-200 text-slate-400 group-hover:text-primary transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                    No customers found matching "{search}"
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {data?.pagination && (
          <div className="border-t p-4 flex items-center justify-between bg-slate-50 text-sm text-muted-foreground">
            <div>
              Showing {data.data.length} of {data.pagination.total} users
            </div>
            {data.pagination.totalPages > 1 && (
              <div className="flex items-center gap-2">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
