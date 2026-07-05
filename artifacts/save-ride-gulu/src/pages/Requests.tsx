import { useState } from "react";
import { useListRequests } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, ArrowRight } from "lucide-react";
import { formatUGX, formatRelativeTime } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListRequestsStatus } from "@workspace/api-client-react";

export default function RequestsList() {
  const [statusTab, setStatusTab] = useState<ListRequestsStatus>("all");

  const { data, isLoading } = useListRequests({ 
    status: statusTab,
    limit: 50 
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Ride Requests</h2>
          <p className="text-muted-foreground mt-1">Live dispatch board and historical requests.</p>
        </div>
      </div>

      <div className="border rounded-md bg-white flex-1 flex flex-col min-h-0 overflow-hidden shadow-sm">
        <div className="p-4 border-b bg-slate-50">
          <Tabs value={statusTab} onValueChange={(v) => setStatusTab(v as ListRequestsStatus)} className="w-full">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:text-green-600">Active</TabsTrigger>
              <TabsTrigger value="accepted" className="data-[state=active]:text-blue-600">Accepted</TabsTrigger>
              <TabsTrigger value="done">Done</TabsTrigger>
              <TabsTrigger value="cancelled" className="data-[state=active]:text-red-600">Cancelled</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 shadow-sm bg-white">
              <TableRow>
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Boda</TableHead>
                <TableHead className="w-[300px]">Route</TableHead>
                <TableHead>Fare</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-[60px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-[250px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[60px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-[40px] ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((req) => (
                  <TableRow key={req.id} className="group cursor-pointer hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">
                      <Link href={`/requests/${req.id}`}>#{req.id.substring(0, 6)}</Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/requests/${req.id}`} className="block w-full">
                        <div className="font-medium text-slate-900 group-hover:text-primary transition-colors">{req.customer.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{req.customer.phone}</div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      {req.boda ? (
                         <Link href={`/requests/${req.id}`} className="block w-full">
                          <div className="font-medium text-slate-900 group-hover:text-primary transition-colors">{req.boda.name}</div>
                          <div className="text-xs text-muted-foreground font-mono">{req.boda.phone}</div>
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link href={`/requests/${req.id}`} className="flex flex-col gap-1 w-full text-xs">
                        <div className="truncate max-w-[280px]" title={req.pickupAddress}>
                          <span className="font-semibold text-green-600 mr-1">A</span> {req.pickupAddress}
                        </div>
                        <div className="truncate max-w-[280px] text-muted-foreground" title={req.dropoffAddress}>
                          <span className="font-semibold text-red-600 mr-1">B</span> {req.dropoffAddress}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/requests/${req.id}`} className="block w-full font-mono text-sm font-medium">
                        {formatUGX(req.actualFareUgx || req.fareEstimateUgx)}
                        {!req.actualFareUgx && <span className="text-xs text-slate-400 font-sans font-normal ml-1">est</span>}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/requests/${req.id}`} className="block w-full text-xs text-muted-foreground">
                        {formatRelativeTime(req.createdAt)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/requests/${req.id}`} className="block w-full">
                        <Badge variant={req.status}>
                          {req.status}
                        </Badge>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/requests/${req.id}`} className="inline-flex items-center justify-center p-2 rounded-full hover:bg-slate-200 text-slate-400 group-hover:text-primary transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-48 text-center text-muted-foreground">
                    No requests found for this status.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {data?.pagination && (
          <div className="border-t p-4 flex items-center justify-between bg-slate-50 text-sm text-muted-foreground">
            <div>
              Showing {data.data.length} of {data.pagination.total} requests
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
