import { useState } from "react";
import { useListBodas } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, ChevronRight, Star } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListBodasStatus } from "@workspace/api-client-react";

export default function BodasList() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ListBodasStatus>("all");
  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading } = useListBodas({ 
    search: debouncedSearch || undefined,
    status: statusFilter,
    limit: 50 
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Boda Drivers</h2>
          <p className="text-muted-foreground mt-1">Manage fleet, monitor status, and track performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as ListBodasStatus)}>
            <SelectTrigger className="w-[140px] bg-white">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Drivers</SelectItem>
              <SelectItem value="online">Online Only</SelectItem>
              <SelectItem value="offline">Offline Only</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search name or plate..."
              className="pl-9 bg-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="border rounded-md bg-white flex-1 flex flex-col min-h-0 overflow-hidden shadow-sm">
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Rating</TableHead>
                <TableHead className="text-right">Rides</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-[200px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[50px] mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-[40px] ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((boda) => (
                  <TableRow key={boda.id} className="group cursor-pointer hover:bg-slate-50">
                    <TableCell>
                      <Link href={`/bodas/${boda.id}`} className="flex items-center gap-3 w-full">
                        <div className="relative">
                          <Avatar className="h-10 w-10 border border-slate-200">
                            <AvatarImage src={boda.avatarUrl || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary font-medium">
                              {boda.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${boda.onlineStatus === 'online' ? 'bg-green-500' : 'bg-slate-300'}`} />
                        </div>
                        <div>
                          <div className="font-medium text-slate-900 group-hover:text-primary transition-colors flex items-center gap-2">
                            {boda.name}
                            {boda.status === 'suspended' && <Badge variant="suspended" className="h-4 text-[10px] px-1 py-0">Suspended</Badge>}
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            {boda.onlineStatus === 'online' ? <span className="text-green-600 font-medium">Online</span> : <span>Offline • {formatRelativeTime(boda.lastSeen)}</span>}
                          </div>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/bodas/${boda.id}`} className="block w-full font-mono text-sm">
                        {boda.phone}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/bodas/${boda.id}`} className="block w-full">
                        <div className="bg-yellow-100 border border-yellow-400 text-yellow-900 font-mono font-bold px-2 py-0.5 rounded text-xs inline-block">
                          {boda.moto.plateNumber}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{boda.moto.make}</div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/bodas/${boda.id}`} className="block w-full">
                         <Badge variant={boda.status === 'active' ? 'outline' : 'suspended'} className={boda.status === 'active' ? 'border-green-200 text-green-700 bg-green-50' : ''}>
                          {boda.status}
                        </Badge>
                      </Link>
                    </TableCell>
                    <TableCell className="text-center">
                      <Link href={`/bodas/${boda.id}`} className="inline-flex items-center justify-center gap-1 font-medium w-full">
                        {boda.rating} <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/bodas/${boda.id}`} className="block w-full font-medium">
                        {boda.totalRides}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/bodas/${boda.id}`} className="inline-flex items-center justify-center p-2 rounded-full hover:bg-slate-200 text-slate-400 group-hover:text-primary transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center text-muted-foreground">
                    No bodas found matching filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {data?.pagination && (
          <div className="border-t p-4 flex items-center justify-between bg-slate-50 text-sm text-muted-foreground">
            <div>
              Showing {data.data.length} of {data.pagination.total} bodas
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
