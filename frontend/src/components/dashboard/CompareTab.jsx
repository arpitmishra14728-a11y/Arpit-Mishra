import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { CheckCircle2, XCircle, Info, TrendingDown, Target } from 'lucide-react';

// Mock comparison data
const mockBaselineRoute = {
  routeId: 'RT-004',
  vesselType: 'Bulk Carrier',
  fuelType: 'HFO',
  ghgIntensity: 91.8,
  fuelConsumption: 1100,
  distance: 4100,
  totalEmissions: 2560
};

const mockComparisonRoutes = [
  {
    routeId: 'RT-001',
    vesselType: 'Container Ship',
    fuelType: 'HFO',
    ghgIntensity: 92.5,
    fuelConsumption: 1250,
    distance: 4500,
    totalEmissions: 2850
  },
  {
    routeId: 'RT-002',
    vesselType: 'Tanker',
    fuelType: 'LNG',
    ghgIntensity: 87.2,
    fuelConsumption: 980,
    distance: 3800,
    totalEmissions: 2180
  },
  {
    routeId: 'RT-003',
    vesselType: 'Container Ship',
    fuelType: 'MGO',
    ghgIntensity: 94.1,
    fuelConsumption: 1450,
    distance: 5200,
    totalEmissions: 3320
  },
  {
    routeId: 'RT-005',
    vesselType: 'Tanker',
    fuelType: 'Biofuel',
    ghgIntensity: 78.5,
    fuelConsumption: 890,
    distance: 3500,
    totalEmissions: 1680
  }
];

const TARGET_INTENSITY = 89.3368; // 2% below 91.16

export const CompareTab = () => {
  const baseline = mockBaselineRoute;
  const comparisonRoutes = mockComparisonRoutes;

  // Calculate comparison metrics
  const comparisonData = useMemo(() => {
    return comparisonRoutes.map(route => {
      const percentDiff = ((route.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
      const isCompliant = route.ghgIntensity <= TARGET_INTENSITY;
      return {
        ...route,
        percentDiff: percentDiff.toFixed(2),
        isCompliant
      };
    });
  }, [comparisonRoutes, baseline]);

  // Chart data
  const chartData = [
    {
      name: baseline.routeId + ' (Baseline)',
      intensity: baseline.ghgIntensity,
      type: 'baseline'
    },
    ...comparisonData.map(route => ({
      name: route.routeId,
      intensity: route.ghgIntensity,
      type: route.isCompliant ? 'compliant' : 'non-compliant'
    }))
  ];

  // Stats
  const stats = {
    compliantRoutes: comparisonData.filter(r => r.isCompliant).length,
    nonCompliantRoutes: comparisonData.filter(r => !r.isCompliant).length,
    avgReduction: (comparisonData.reduce((sum, r) => sum + parseFloat(r.percentDiff), 0) / comparisonData.length).toFixed(2)
  };

  return (
    <div className="space-y-6">
      {/* Info Alert */}
      <Alert className="border-primary/50 bg-primary-light">
        <Info className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">Comparison Target</AlertTitle>
        <AlertDescription className="text-primary/80">
          Target GHG Intensity: <strong>{TARGET_INTENSITY.toFixed(4)} gCO₂e/MJ</strong> (2% reduction from 91.16 gCO₂e/MJ baseline standard)
        </AlertDescription>
      </Alert>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliant Routes</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.compliantRoutes}</div>
            <p className="text-xs text-muted-foreground mt-1">Meeting target intensity</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Non-Compliant Routes</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.nonCompliantRoutes}</div>
            <p className="text-xs text-muted-foreground mt-1">Exceeding target intensity</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg vs Baseline</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${parseFloat(stats.avgReduction) < 0 ? 'text-success' : 'text-destructive'}`}>
              {stats.avgReduction > 0 ? '+' : ''}{stats.avgReduction}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Average difference</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>GHG Intensity Comparison</CardTitle>
          <CardDescription>Baseline vs comparison routes with compliance target</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="name" 
                tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis 
                tick={{ fill: 'hsl(var(--foreground))' }}
                label={{ value: 'GHG Intensity (gCO₂e/MJ)', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--foreground))' } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.5rem'
                }}
              />
              <Legend />
              <ReferenceLine 
                y={TARGET_INTENSITY} 
                stroke="hsl(var(--success))" 
                strokeDasharray="3 3" 
                label={{ value: 'Target', position: 'right', fill: 'hsl(var(--success))' }}
              />
              <Bar 
                dataKey="intensity" 
                fill="hsl(var(--primary))" 
                name="GHG Intensity"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Comparison</CardTitle>
          <CardDescription>Route-by-route comparison against baseline</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Route ID</TableHead>
                  <TableHead>Vessel Type</TableHead>
                  <TableHead>Fuel Type</TableHead>
                  <TableHead className="text-right">GHG Intensity</TableHead>
                  <TableHead className="text-right">% Diff vs Baseline</TableHead>
                  <TableHead className="text-center">Compliance Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Baseline Row */}
                <TableRow className="bg-muted/50">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {baseline.routeId}
                      <Badge variant="outline" className="bg-primary-light text-primary">Baseline</Badge>
                    </div>
                  </TableCell>
                  <TableCell>{baseline.vesselType}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{baseline.fuelType}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {baseline.ghgIntensity.toFixed(2)} <span className="text-xs text-muted-foreground">gCO₂e/MJ</span>
                  </TableCell>
                  <TableCell className="text-right">-</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline">Reference</Badge>
                  </TableCell>
                </TableRow>

                {/* Comparison Rows */}
                {comparisonData.map((route) => (
                  <TableRow key={route.routeId}>
                    <TableCell className="font-medium">{route.routeId}</TableCell>
                    <TableCell>{route.vesselType}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{route.fuelType}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {route.ghgIntensity.toFixed(2)} <span className="text-xs text-muted-foreground">gCO₂e/MJ</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={parseFloat(route.percentDiff) < 0 ? 'text-success' : 'text-destructive'}>
                        {route.percentDiff > 0 ? '+' : ''}{route.percentDiff}%
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      {route.isCompliant ? (
                        <Badge className="bg-success-light text-success border-success/20">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Compliant
                        </Badge>
                      ) : (
                        <Badge className="bg-destructive-light text-destructive border-destructive/20">
                          <XCircle className="h-3 w-3 mr-1" />
                          Non-Compliant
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
    </div>
  );
};

export default CompareTab;
