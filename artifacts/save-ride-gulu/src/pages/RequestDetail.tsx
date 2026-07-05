import { useGetRequest } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, ArrowLeft, Clock, Banknote, User, Bike, CheckCircle2, XCircle } from "lucide-react";
import { formatUGX, formatDateTime, formatRelativeTime } from "@/lib/utils";
import { Link } from "wouter";
import { getGetRequestQueryKey } from "@workspace/api-client-react";

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: request, isLoading } = useGetRequest(id || "", { 
    query: { enabled: !!id, queryKey: getGetRequestQueryKey(id || "") } 
  });

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-[400px] w-full" /></div>;
  }

  if (!request) {
    return <div className="p-8 text-center text-muted-foreground">Request not found.</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center gap-4">
          <Link href="/requests" className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
              Request Details
              <Badge variant={request.status} className="uppercase text-xs tracking-wider">
                {request.status}
              </Badge>
            </h2>
            <div className="text-sm font-mono text-muted-foreground mt-1">ID: {request.id}</div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-sm font-medium text-slate-900">{formatDateTime(request.createdAt)}</div>
          <div className="text-xs text-muted-foreground">{formatRelativeTime(request.createdAt)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Parties Involved */}
        <div className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50 rounded-t-lg">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
                <User className="w-4 h-4" /> Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <Link href={`/users/${request.customer.id}`} className="font-bold text-lg text-slate-900 hover:text-primary transition-colors">
                    {request.customer.name}
                  </Link>
                  <div className="font-mono text-sm text-slate-600 mt-1">{request.customer.phone}</div>
                </div>
                <Badge variant="outline" className="font-mono">User</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50 rounded-t-lg">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
                <Bike className="w-4 h-4" /> Assigned Boda
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {request.boda ? (
                <div className="flex items-center justify-between">
                  <div>
                    <Link href={`/bodas/${request.boda.id}`} className="font-bold text-lg text-slate-900 hover:text-primary transition-colors">
                      {request.boda.name}
                    </Link>
                    <div className="font-mono text-sm text-slate-600 mt-1">{request.boda.phone}</div>
                  </div>
                  <div className="text-right">
                    <div className="bg-yellow-100 border border-yellow-400 text-yellow-900 font-mono font-bold px-2 py-0.5 rounded text-xs inline-block">
                      {request.boda.moto.plateNumber}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-slate-500 italic">
                  No boda assigned yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Route and Financials */}
        <div className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50 rounded-t-lg">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
                <MapPin className="w-4 h-4" /> Route
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 relative">
              <div className="absolute left-7 top-8 bottom-8 w-0.5 bg-slate-200 z-0"></div>
              
              <div className="flex items-start gap-4 mb-6 relative z-10">
                <div className="w-6 h-6 rounded-full bg-green-100 border-2 border-green-600 flex items-center justify-center text-[10px] font-bold text-green-700 shrink-0 mt-0.5">A</div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Pickup</div>
                  <div className="font-medium text-slate-900 leading-snug">{request.pickupAddress}</div>
                  {(request.pickupLat && request.pickupLng) && (
                    <div className="text-[10px] font-mono text-slate-400 mt-1">{request.pickupLat.toFixed(5)}, {request.pickupLng.toFixed(5)}</div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-4 relative z-10">
                <div className="w-6 h-6 rounded-full bg-red-100 border-2 border-red-600 flex items-center justify-center text-[10px] font-bold text-red-700 shrink-0 mt-0.5">B</div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Dropoff</div>
                  <div className="font-medium text-slate-900 leading-snug">{request.dropoffAddress}</div>
                  {(request.dropoffLat && request.dropoffLng) && (
                     <div className="text-[10px] font-mono text-slate-400 mt-1">{request.dropoffLat.toFixed(5)}, {request.dropoffLng.toFixed(5)}</div>
                  )}
                </div>
              </div>

              {request.distanceKm && (
                <div className="mt-6 pt-4 border-t border-slate-100 text-sm flex justify-between">
                  <span className="text-muted-foreground">Est. Distance</span>
                  <span className="font-medium">{request.distanceKm} km</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200">
             <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50 rounded-t-lg">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
                <Banknote className="w-4 h-4" /> Fare
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex justify-between items-end mb-2">
                <div className="text-sm text-muted-foreground">Estimated</div>
                <div className="font-mono text-lg">{formatUGX(request.fareEstimateUgx)}</div>
              </div>
              
              {request.actualFareUgx && (
                <div className="flex justify-between items-end pt-3 border-t border-slate-100 mt-2">
                  <div className="text-sm font-bold text-slate-900">Actual Charged</div>
                  <div className="font-mono text-2xl font-bold text-primary">{formatUGX(request.actualFareUgx)}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Timeline / Status updates */}
      <Card className="border-slate-200">
         <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50 rounded-t-lg">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
            <Clock className="w-4 h-4" /> Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between text-sm">
            <div className="text-center">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-600">
                <Clock className="w-4 h-4" />
              </div>
              <div className="font-medium text-slate-900">Created</div>
              <div className="text-xs text-muted-foreground mt-1">{formatDateTime(request.createdAt).split(' ')[1]}</div>
            </div>
            
            <div className="flex-1 h-px bg-slate-200 mx-4"></div>

            <div className={`text-center ${request.acceptedAt ? '' : 'opacity-40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 ${request.acceptedAt ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="font-medium text-slate-900">Accepted</div>
              <div className="text-xs text-muted-foreground mt-1">
                {request.acceptedAt ? formatDateTime(request.acceptedAt).split(' ')[1] : '--:--'}
              </div>
            </div>

            <div className="flex-1 h-px bg-slate-200 mx-4"></div>

            <div className={`text-center ${request.completedAt || request.status === 'cancelled' ? '' : 'opacity-40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 ${
                request.status === 'done' ? 'bg-green-100 text-green-600' : 
                request.status === 'cancelled' ? 'bg-red-100 text-red-600' : 
                'bg-slate-100 text-slate-400'
              }`}>
                {request.status === 'cancelled' ? <XCircle className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
              </div>
              <div className="font-medium text-slate-900">
                {request.status === 'cancelled' ? 'Cancelled' : 'Completed'}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {request.completedAt ? formatDateTime(request.completedAt).split(' ')[1] : '--:--'}
              </div>
            </div>
          </div>
          
          {request.cancellationReason && (
            <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-md text-red-800">
              <div className="font-bold text-sm mb-1">Cancellation Reason:</div>
              <div className="text-sm">{request.cancellationReason}</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
