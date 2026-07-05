import { useGetBoda, useGetBodaRides, useGetBodaLocation, useUpdateBodaStatus, getGetBodaQueryKey, getGetBodaRidesQueryKey, getGetBodaLocationQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, ShieldCheck, Bike, Star, ArrowLeft, MoreVertical, Ban, CheckCircle } from "lucide-react";
import { formatUGX, formatDateTime, formatRelativeTime } from "@/lib/utils";
import { Link } from "wouter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";

export default function BodaDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: boda, isLoading } = useGetBoda(id || "", { 
    query: { enabled: !!id, queryKey: getGetBodaQueryKey(id || "") } 
  });
  
  const { data: rides, isLoading: isLoadingRides } = useGetBodaRides(id || "", { 
    query: { enabled: !!id, queryKey: getGetBodaRidesQueryKey(id || "") } 
  });
  
  const { data: location } = useGetBodaLocation(id || "", { 
    query: { enabled: !!id, queryKey: getGetBodaLocationQueryKey(id || ""), refetchInterval: 10000 } 
  });

  const updateStatus = useUpdateBodaStatus();

  const handleStatusToggle = () => {
    if (!boda) return;
    const newStatus = boda.status === 'active' ? 'suspended' : 'active';
    updateStatus.mutate(
      { bodaId: boda.id, data: { status: newStatus } },
      {
        onSuccess: (updatedData) => {
          queryClient.setQueryData(getGetBodaQueryKey(boda.id), updatedData);
        }
      }
    );
  };

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-[400px] w-full" /></div>;
  }

  if (!boda) {
    return <div className="p-8 text-center text-muted-foreground">Boda not found.</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/bodas" className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
            Boda Profile
            <Badge variant={boda.status === 'active' ? 'active' : 'suspended'} className="uppercase">
              {boda.status}
            </Badge>
            <div className={`w-2.5 h-2.5 rounded-full ${boda.onlineStatus === 'online' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-slate-300'}`} title={`Currently ${boda.onlineStatus}`} />
          </h2>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleStatusToggle} className={boda.status === 'active' ? 'text-red-600' : 'text-green-600'}>
              {boda.status === 'active' ? <><Ban className="w-4 h-4 mr-2" /> Suspend Driver</> : <><CheckCircle className="w-4 h-4 mr-2" /> Activate Driver</>}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-slate-200 shadow-sm overflow-hidden">
          <div className="h-32 bg-slate-900 relative">
            <div className="absolute -bottom-12 left-6">
              <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                <AvatarImage src={boda.avatarUrl || undefined} />
                <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
                  {boda.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
          <CardContent className="pt-16 pb-6 space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">{boda.name}</h3>
              <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm font-mono">
                <Phone className="w-3 h-3" /> {boda.phone}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-center flex-1 border-r border-slate-200">
                <div className="flex items-center justify-center gap-1 text-amber-500 font-bold">
                  {boda.rating} <Star className="w-4 h-4 fill-current" />
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Rating</div>
              </div>
              <div className="text-center flex-1">
                <div className="font-bold text-slate-900">{boda.totalRides}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Rides</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-700">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <div>
                  <div className="font-medium">License</div>
                  <div className="font-mono text-muted-foreground">{boda.licenseNumber}</div>
                </div>
              </div>
              {boda.nidNumber && (
                <div className="flex items-center gap-3 text-sm text-slate-700">
                  <div className="w-4 h-4 flex items-center justify-center border border-slate-400 rounded-sm text-[8px] font-bold text-slate-400">ID</div>
                  <div>
                    <div className="font-medium">National ID</div>
                    <div className="font-mono text-muted-foreground">{boda.nidNumber}</div>
                  </div>
                </div>
              )}
            </div>

            {location && (
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-sm text-slate-900 font-medium mb-2">
                  <MapPin className="w-4 h-4 text-primary" /> Last Known Location
                </div>
                <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-xs font-mono space-y-1">
                  <div>Lat: {location.lat.toFixed(6)}</div>
                  <div>Lng: {location.lng.toFixed(6)}</div>
                  <div className="text-muted-foreground pt-1 border-t border-slate-200 mt-1">
                    Updated {formatRelativeTime(location.updatedAt)}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-slate-200 bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Bike className="w-5 h-5 text-primary" />
                Vehicle Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                <div>
                  <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Plate Number</div>
                  <div className="text-3xl font-mono font-bold tracking-tight text-slate-900 mt-1 bg-yellow-400 inline-block px-3 py-1 rounded-sm border-2 border-black">
                    {boda.moto.plateNumber}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg text-slate-900">{boda.moto.make} {boda.moto.model}</div>
                  <div className="text-muted-foreground flex items-center gap-2 justify-end mt-1">
                    <div className="w-3 h-3 rounded-full border border-slate-300 shadow-inner" style={{ backgroundColor: boda.moto.color }}></div>
                    {boda.moto.year} model
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="rides" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="rides">Ride History</TabsTrigger>
              <TabsTrigger value="earnings">Earnings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="rides" className="mt-4">
              <Card className="border-slate-200">
                <CardHeader>
                  <CardTitle>Recent Rides</CardTitle>
                  <CardDescription>The 50 most recent rides by this driver.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Fare</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoadingRides ? (
                         <TableRow><TableCell colSpan={5} className="text-center py-8"><Skeleton className="h-4 w-32 mx-auto" /></TableCell></TableRow>
                      ) : rides && rides.length > 0 ? (
                        rides.map((ride) => (
                          <TableRow key={ride.id} className="cursor-pointer hover:bg-slate-50 group">
                            <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                              {formatDateTime(ride.createdAt)}
                            </TableCell>
                            <TableCell className="font-medium">
                              {ride.userName || 'Unknown'}
                            </TableCell>
                            <TableCell>
                              <div className="text-xs truncate max-w-[200px]" title={ride.pickupAddress}>{ride.pickupAddress}</div>
                              <div className="text-xs text-muted-foreground truncate max-w-[200px]" title={ride.dropoffAddress}>→ {ride.dropoffAddress}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={ride.status === 'done' ? 'done' : ride.status === 'cancelled' ? 'cancelled' : 'active'}>
                                {ride.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono font-medium text-slate-900 group-hover:text-primary transition-colors">
                              {formatUGX(ride.fareUgx)}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No rides found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="earnings" className="mt-4">
              <Card className="border-slate-200">
                <CardContent className="pt-6 flex flex-col items-center justify-center py-12">
                  <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Lifetime Earnings</div>
                  <div className="text-5xl font-mono font-bold text-slate-900">{formatUGX(boda.totalEarningsUgx || 0)}</div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
