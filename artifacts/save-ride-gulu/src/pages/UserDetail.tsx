import { useGetUser, useGetUserRides, useGetUserWallet, useGetUserTransactions, useGetUserActivities, useUpdateUserStatus, getGetUserQueryKey, getGetUserRidesQueryKey, getGetUserWalletQueryKey, getGetUserTransactionsQueryKey, getGetUserActivitiesQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Mail, ArrowLeft, MoreVertical, Wallet as WalletIcon, ArrowDownRight, ArrowUpRight, Ban, CheckCircle, Activity } from "lucide-react";
import { formatUGX, formatDateTime, formatRelativeTime } from "@/lib/utils";
import { Link } from "wouter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: user, isLoading: isLoadingUser } = useGetUser(id || "", { 
    query: { enabled: !!id, queryKey: getGetUserQueryKey(id || "") } 
  });
  
  const { data: rides, isLoading: isLoadingRides } = useGetUserRides(id || "", { 
    query: { enabled: !!id, queryKey: getGetUserRidesQueryKey(id || "") } 
  });
  
  const { data: wallet, isLoading: isLoadingWallet } = useGetUserWallet(id || "", { 
    query: { enabled: !!id, queryKey: getGetUserWalletQueryKey(id || "") } 
  });

  const { data: transactions, isLoading: isLoadingTransactions } = useGetUserTransactions(id || "", {
    query: { enabled: !!id, queryKey: getGetUserTransactionsQueryKey(id || "") }
  });

  const { data: activities, isLoading: isLoadingActivities } = useGetUserActivities(id || "", {
    query: { enabled: !!id, queryKey: getGetUserActivitiesQueryKey(id || "") }
  });

  const updateStatus = useUpdateUserStatus();

  const handleStatusToggle = () => {
    if (!user) return;
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    updateStatus.mutate(
      { userId: user.id, data: { status: newStatus } },
      {
        onSuccess: (updatedData) => {
          queryClient.setQueryData(getGetUserQueryKey(user.id), updatedData);
        }
      }
    );
  };

  if (isLoadingUser) {
    return <div className="space-y-6"><Skeleton className="h-[400px] w-full" /></div>;
  }

  if (!user) {
    return <div className="p-8 text-center text-muted-foreground">User not found.</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/users" className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
            Customer Profile
            <Badge variant={user.status === 'active' ? 'active' : 'suspended'} className="uppercase">
              {user.status}
            </Badge>
          </h2>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleStatusToggle} className={user.status === 'active' ? 'text-red-600' : 'text-green-600'}>
              {user.status === 'active' ? <><Ban className="w-4 h-4 mr-2" /> Suspend User</> : <><CheckCircle className="w-4 h-4 mr-2" /> Activate User</>}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-slate-200 shadow-sm">
          <CardHeader className="text-center pb-2">
            <Avatar className="h-24 w-24 mx-auto border-2 border-slate-100 shadow-sm mb-4">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="bg-slate-100 text-slate-600 text-2xl font-medium">
                {user.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-xl font-bold text-slate-900">{user.name}</CardTitle>
            <CardDescription className="flex items-center justify-center gap-1 mt-1 font-mono">
              <Phone className="w-3 h-3" /> {user.phone}
            </CardDescription>
            {user.email && (
              <div className="flex items-center justify-center gap-1 mt-1 text-sm text-muted-foreground">
                <Mail className="w-3 h-3" /> {user.email}
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-6 pt-4 border-t border-slate-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Total Rides</span>
              <span className="font-bold text-slate-900">{user.totalRides}</span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Member Since</span>
              <span className="font-medium text-slate-900">{formatDateTime(user.createdAt).split(' ')[0]}</span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Last Seen</span>
              <span className="font-medium text-slate-900">{formatRelativeTime(user.lastSeen || user.createdAt)}</span>
            </div>

            {user.referralCode && (
              <div className="flex flex-col gap-1 text-sm">
                <span className="text-muted-foreground">Referral Code</span>
                <code className="bg-slate-100 px-2 py-1 rounded text-primary font-bold text-center border border-slate-200 border-dashed">{user.referralCode}</code>
              </div>
            )}

            {(user.homeAddress || user.workAddress) && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" /> Saved Locations
                </div>
                {user.homeAddress && (
                  <div className="text-xs">
                    <span className="font-medium text-slate-700">Home:</span>
                    <p className="text-muted-foreground mt-0.5">{user.homeAddress}</p>
                  </div>
                )}
                {user.workAddress && (
                  <div className="text-xs">
                    <span className="font-medium text-slate-700">Work:</span>
                    <p className="text-muted-foreground mt-0.5">{user.workAddress}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg text-primary">
                    <WalletIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Wallet Balance</p>
                    {isLoadingWallet ? (
                      <Skeleton className="h-8 w-24 mt-1" />
                    ) : (
                      <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-900">
                        {formatUGX(wallet?.balanceUgx)}
                      </h3>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex gap-8">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-1 mb-1">
                      <ArrowDownRight className="w-4 h-4 text-green-600" /> Total Top-ups
                    </p>
                    {isLoadingWallet ? <Skeleton className="h-6 w-20" /> : <div className="text-lg font-mono font-medium">{formatUGX(wallet?.totalTopUps)}</div>}
                  </div>
                  <div>
                     <p className="text-sm font-medium text-muted-foreground flex items-center gap-1 mb-1">
                      <ArrowUpRight className="w-4 h-4 text-slate-600" /> Total Spent
                    </p>
                    {isLoadingWallet ? <Skeleton className="h-6 w-20" /> : <div className="text-lg font-mono font-medium">{formatUGX(wallet?.totalSpent)}</div>}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="rides" className="w-full">
            <TabsList className="grid w-full grid-cols-3 max-w-[400px]">
              <TabsTrigger value="rides">Ride History</TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="activities">Log</TabsTrigger>
            </TabsList>
            
            <TabsContent value="rides" className="mt-4">
              <Card className="border-slate-200">
                <CardHeader>
                  <CardTitle>Recent Rides</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Boda</TableHead>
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
                          <TableRow key={ride.id} className="cursor-pointer hover:bg-slate-50">
                            <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                              {formatDateTime(ride.createdAt)}
                            </TableCell>
                            <TableCell className="font-medium text-primary hover:underline">
                              {ride.bodaId ? <Link href={`/bodas/${ride.bodaId}`}>{ride.bodaName || 'View Boda'}</Link> : 'Unassigned'}
                            </TableCell>
                            <TableCell>
                              <div className="text-xs truncate max-w-[180px]" title={ride.pickupAddress}>{ride.pickupAddress}</div>
                              <div className="text-xs text-muted-foreground truncate max-w-[180px]" title={ride.dropoffAddress}>→ {ride.dropoffAddress}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={ride.status === 'done' ? 'done' : ride.status === 'cancelled' ? 'cancelled' : 'active'}>
                                {ride.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono font-medium">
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
            
            <TabsContent value="transactions" className="mt-4">
              <Card className="border-slate-200">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoadingTransactions ? (
                         <TableRow><TableCell colSpan={5} className="text-center py-8"><Skeleton className="h-4 w-32 mx-auto" /></TableCell></TableRow>
                      ) : transactions && transactions.length > 0 ? (
                        transactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                              {formatDateTime(tx.createdAt)}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize text-xs font-normal">
                                {tx.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">{tx.description}</TableCell>
                            <TableCell>
                               <span className={`text-xs font-medium ${tx.status === 'completed' ? 'text-green-600' : tx.status === 'failed' ? 'text-red-600' : 'text-amber-600'}`}>
                                {tx.status}
                              </span>
                            </TableCell>
                            <TableCell className={`text-right font-mono font-medium ${tx.type === 'topup' || tx.type === 'bonus' ? 'text-green-600' : 'text-slate-900'}`}>
                              {tx.type === 'topup' || tx.type === 'bonus' ? '+' : '-'}{formatUGX(tx.amountUgx)}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No transactions found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activities" className="mt-4">
              <Card className="border-slate-200">
                <CardContent className="p-6">
                  {isLoadingActivities ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                  ) : activities && activities.length > 0 ? (
                     <div className="space-y-4">
                      {activities.map((item) => (
                        <div key={item.id} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                          <div className="mt-1 bg-slate-100 p-2 rounded-full">
                            <Activity className="w-4 h-4 text-slate-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900">
                              {item.description}
                            </p>
                            <div className="text-xs text-muted-foreground mt-1">
                              {formatDateTime(item.timestamp)}
                            </div>
                          </div>
                          <Badge variant="secondary" className="capitalize text-[10px]">
                            {item.type.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">No activities recorded.</div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
