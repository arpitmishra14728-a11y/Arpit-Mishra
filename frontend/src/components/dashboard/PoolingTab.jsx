import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Users, CheckCircle2, XCircle, AlertCircle, TrendingUp, Info } from 'lucide-react';

// Mock ship data with adjusted CB
const mockShips = [
  { shipId: 'SHIP-001', name: 'Atlantic Voyager', adjustedCB: 45.8, vesselType: 'Container Ship' },
  { shipId: 'SHIP-002', name: 'Pacific Explorer', adjustedCB: -32.5, vesselType: 'Tanker' },
  { shipId: 'SHIP-003', name: 'Nordic Star', adjustedCB: 28.3, vesselType: 'Bulk Carrier' },
  { shipId: 'SHIP-004', name: 'Southern Cross', adjustedCB: -15.7, vesselType: 'Container Ship' },
  { shipId: 'SHIP-005', name: 'Eastern Wind', adjustedCB: 52.1, vesselType: 'Tanker' },
  { shipId: 'SHIP-006', name: 'Western Pride', adjustedCB: -8.2, vesselType: 'Bulk Carrier' },
];

export const PoolingTab = () => {
  const [selectedShips, setSelectedShips] = useState([]);
  const [selectedYear, setSelectedYear] = useState('2024');
  const [pools, setPools] = useState([]);

  // Toggle ship selection
  const toggleShip = (shipId) => {
    setSelectedShips(prev => 
      prev.includes(shipId)
        ? prev.filter(id => id !== shipId)
        : [...prev, shipId]
    );
  };

  // Calculate pool metrics
  const getPoolMetrics = () => {
    const members = mockShips.filter(ship => selectedShips.includes(ship.shipId));
    const totalCB = members.reduce((sum, ship) => sum + ship.adjustedCB, 0);
    const surplusShips = members.filter(ship => ship.adjustedCB > 0);
    const deficitShips = members.filter(ship => ship.adjustedCB < 0);
    
    return {
      members,
      totalCB,
      surplusShips,
      deficitShips,
      isValid: totalCB >= 0 && members.length >= 2
    };
  };

  const poolMetrics = getPoolMetrics();

  // Validate pooling rules
  const validatePool = () => {
    if (poolMetrics.members.length < 2) {
      return { valid: false, message: 'Pool must contain at least 2 ships' };
    }
    
    if (poolMetrics.totalCB < 0) {
      return { valid: false, message: 'Total pool compliance balance must be non-negative' };
    }
    
    // Check if any deficit ship would exit worse
    for (const ship of poolMetrics.deficitShips) {
      const distributedCB = poolMetrics.totalCB / poolMetrics.members.length;
      if (ship.adjustedCB + distributedCB < ship.adjustedCB) {
        return { valid: false, message: `Ship ${ship.name} would exit with worse deficit` };
      }
    }
    
    // Check if any surplus ship would exit negative
    for (const ship of poolMetrics.surplusShips) {
      const distributedCB = poolMetrics.totalCB / poolMetrics.members.length;
      if (distributedCB < 0) {
        return { valid: false, message: `Ship ${ship.name} would exit with negative balance` };
      }
    }
    
    return { valid: true, message: 'Pool configuration is valid' };
  };

  const validation = validatePool();

  const handleCreatePool = () => {
    if (!validation.valid) {
      toast.error('Invalid pool configuration', {
        description: validation.message
      });
      return;
    }
    
    const newPool = {
      poolId: `POOL-${pools.length + 1}`,
      year: selectedYear,
      members: poolMetrics.members.map(ship => ({
        ...ship,
        cbBefore: ship.adjustedCB,
        cbAfter: poolMetrics.totalCB / poolMetrics.members.length
      })),
      totalCB: poolMetrics.totalCB,
      createdAt: new Date().toISOString()
    };
    
    setPools([...pools, newPool]);
    setSelectedShips([]);
    
    toast.success('Pool created successfully', {
      description: `Pool ${newPool.poolId} has been created with ${newPool.members.length} members.`
    });
  };

  return (
    <div className="space-y-6">
      {/* Info Alert */}
      <Alert className="border-primary/50 bg-primary-light">
        <Info className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">Fuel EU Article 21 – Pooling</AlertTitle>
        <AlertDescription className="text-primary/80">
          Create compliance pools to share adjusted compliance balance across multiple ships. Total pool balance must be non-negative.
        </AlertDescription>
      </Alert>

      {/* Pool Metrics */}
      {selectedShips.length > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Selected Ships</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{poolMetrics.members.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Pool members</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pool CB</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${poolMetrics.totalCB >= 0 ? 'text-success' : 'text-destructive'}`}>
                {poolMetrics.totalCB >= 0 ? '+' : ''}{poolMetrics.totalCB.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Combined balance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Surplus Ships</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{poolMetrics.surplusShips.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Positive balance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Deficit Ships</CardTitle>
              <XCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{poolMetrics.deficitShips.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Negative balance</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Validation Alert */}
      {selectedShips.length > 0 && (
        <Alert variant={validation.valid ? "default" : "destructive"} className={validation.valid ? 'border-success bg-success-light' : ''}>
          {validation.valid ? (
            <CheckCircle2 className="h-4 w-4 text-success" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertTitle className={validation.valid ? 'text-success' : ''}>
            {validation.valid ? 'Valid Pool Configuration' : 'Invalid Pool Configuration'}
          </AlertTitle>
          <AlertDescription className={validation.valid ? 'text-success/80' : ''}>
            {validation.message}
          </AlertDescription>
        </Alert>
      )}

      {/* Ship Selection */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Select Ships for Pool</CardTitle>
              <CardDescription>Choose ships to include in the compliance pool</CardDescription>
            </div>
            <Button
              onClick={handleCreatePool}
              disabled={!validation.valid}
              className="sm:w-auto"
            >
              Create Pool
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Select</TableHead>
                  <TableHead>Ship ID</TableHead>
                  <TableHead>Ship Name</TableHead>
                  <TableHead>Vessel Type</TableHead>
                  <TableHead className="text-right">Adjusted CB</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockShips.map((ship) => (
                  <TableRow key={ship.shipId}>
                    <TableCell>
                      <Checkbox
                        checked={selectedShips.includes(ship.shipId)}
                        onCheckedChange={() => toggleShip(ship.shipId)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{ship.shipId}</TableCell>
                    <TableCell>{ship.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{ship.vesselType}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-medium ${ship.adjustedCB >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {ship.adjustedCB >= 0 ? '+' : ''}{ship.adjustedCB.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      {ship.adjustedCB >= 0 ? (
                        <Badge className="bg-success-light text-success border-success/20">
                          Surplus
                        </Badge>
                      ) : (
                        <Badge className="bg-destructive-light text-destructive border-destructive/20">
                          Deficit
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pool Preview */}
      {selectedShips.length > 0 && validation.valid && (
        <Card>
          <CardHeader>
            <CardTitle>Pool Preview</CardTitle>
            <CardDescription>Projected balances after pooling</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ship Name</TableHead>
                    <TableHead className="text-right">CB Before</TableHead>
                    <TableHead className="text-right">CB After</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {poolMetrics.members.map((ship) => {
                    const cbAfter = poolMetrics.totalCB / poolMetrics.members.length;
                    const change = cbAfter - ship.adjustedCB;
                    return (
                      <TableRow key={ship.shipId}>
                        <TableCell className="font-medium">{ship.name}</TableCell>
                        <TableCell className="text-right">
                          <span className={ship.adjustedCB >= 0 ? 'text-success' : 'text-destructive'}>
                            {ship.adjustedCB >= 0 ? '+' : ''}{ship.adjustedCB.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={cbAfter >= 0 ? 'text-success' : 'text-destructive'}>
                            {cbAfter >= 0 ? '+' : ''}{cbAfter.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={change >= 0 ? 'text-success' : 'text-destructive'}>
                            {change >= 0 ? '+' : ''}{change.toFixed(2)}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Created Pools */}
      {pools.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Created Pools</CardTitle>
            <CardDescription>Previously created compliance pools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pools.map((pool) => (
                <div key={pool.poolId} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary-light flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{pool.poolId}</p>
                        <p className="text-sm text-muted-foreground">Year {pool.year} • {pool.members.length} members</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={`${pool.totalCB >= 0 ? 'bg-success-light text-success' : 'bg-destructive-light text-destructive'}`}>
                      Total CB: {pool.totalCB >= 0 ? '+' : ''}{pool.totalCB.toFixed(2)}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {pool.members.map((member) => (
                      <div key={member.shipId} className="text-sm p-2 rounded bg-muted">
                        <p className="font-medium truncate">{member.name}</p>
                        <p className="text-xs text-muted-foreground">
                          <span className={member.cbBefore >= 0 ? 'text-success' : 'text-destructive'}>
                            {member.cbBefore.toFixed(1)}
                          </span>
                          {' → '}
                          <span className={member.cbAfter >= 0 ? 'text-success' : 'text-destructive'}>
                            {member.cbAfter.toFixed(1)}
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PoolingTab;
