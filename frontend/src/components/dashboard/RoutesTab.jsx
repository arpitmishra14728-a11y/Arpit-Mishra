import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { CheckCircle2, Ship, Fuel, Calendar, TrendingUp } from 'lucide-react';

// Mock data
const mockRoutes = [
  {
    routeId: 'RT-001',
    vesselType: 'Container Ship',
    fuelType: 'HFO',
    year: 2024,
    ghgIntensity: 92.5,
    fuelConsumption: 1250,
    distance: 4500,
    totalEmissions: 2850,
    isBaseline: false
  },
  {
    routeId: 'RT-002',
    vesselType: 'Tanker',
    fuelType: 'LNG',
    year: 2024,
    ghgIntensity: 87.2,
    fuelConsumption: 980,
    distance: 3800,
    totalEmissions: 2180,
    isBaseline: false
  },
  {
    routeId: 'RT-003',
    vesselType: 'Container Ship',
    fuelType: 'MGO',
    year: 2024,
    ghgIntensity: 94.1,
    fuelConsumption: 1450,
    distance: 5200,
    totalEmissions: 3320,
    isBaseline: false
  },
  {
    routeId: 'RT-004',
    vesselType: 'Bulk Carrier',
    fuelType: 'HFO',
    year: 2024,
    ghgIntensity: 91.8,
    fuelConsumption: 1100,
    distance: 4100,
    totalEmissions: 2560,
    isBaseline: true
  },
  {
    routeId: 'RT-005',
    vesselType: 'Tanker',
    fuelType: 'Biofuel',
    year: 2024,
    ghgIntensity: 78.5,
    fuelConsumption: 890,
    distance: 3500,
    totalEmissions: 1680,
    isBaseline: false
  },
];

export const RoutesTab = () => {
  const [routes, setRoutes] = useState(mockRoutes);
  const [vesselTypeFilter, setVesselTypeFilter] = useState('all');
  const [fuelTypeFilter, setFuelTypeFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');

  // Get unique values for filters
  const vesselTypes = ['all', ...new Set(routes.map(r => r.vesselType))];
  const fuelTypes = ['all', ...new Set(routes.map(r => r.fuelType))];
  const years = ['all', ...new Set(routes.map(r => r.year.toString()))];

  // Filter routes
  const filteredRoutes = useMemo(() => {
    return routes.filter(route => {
      if (vesselTypeFilter !== 'all' && route.vesselType !== vesselTypeFilter) return false;
      if (fuelTypeFilter !== 'all' && route.fuelType !== fuelTypeFilter) return false;
      if (yearFilter !== 'all' && route.year.toString() !== yearFilter) return false;
      return true;
    });
  }, [routes, vesselTypeFilter, fuelTypeFilter, yearFilter]);

  const handleSetBaseline = (routeId) => {
    setRoutes(prevRoutes =>
      prevRoutes.map(route => ({
        ...route,
        isBaseline: route.routeId === routeId
      }))
    );
    toast.success('Baseline set successfully', {
      description: `Route ${routeId} is now set as the baseline for comparison.`
    });
  };

  // Calculate stats
  const stats = {
    totalRoutes: filteredRoutes.length,
    avgGhgIntensity: (filteredRoutes.reduce((sum, r) => sum + r.ghgIntensity, 0) / filteredRoutes.length).toFixed(2),
    totalEmissions: filteredRoutes.reduce((sum, r) => sum + r.totalEmissions, 0).toFixed(0),
    baselineRoute: routes.find(r => r.isBaseline)?.routeId || 'None'
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Routes</CardTitle>
            <Ship className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRoutes}</div>
            <p className="text-xs text-muted-foreground mt-1">Active routes monitored</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg GHG Intensity</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgGhgIntensity}</div>
            <p className="text-xs text-muted-foreground mt-1">gCO₂e/MJ</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Emissions</CardTitle>
            <Fuel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmissions}</div>
            <p className="text-xs text-muted-foreground mt-1">tonnes CO₂</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Baseline Route</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.baselineRoute}</div>
            <p className="text-xs text-muted-foreground mt-1">Reference route</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Routes Overview</CardTitle>
              <CardDescription>View and manage all shipping routes</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={vesselTypeFilter} onValueChange={setVesselTypeFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Vessel Type" />
                </SelectTrigger>
                <SelectContent>
                  {vesselTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type === 'all' ? 'All Vessels' : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={fuelTypeFilter} onValueChange={setFuelTypeFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Fuel Type" />
                </SelectTrigger>
                <SelectContent>
                  {fuelTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type === 'all' ? 'All Fuels' : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year}>
                      {year === 'all' ? 'All Years' : year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Route ID</TableHead>
                  <TableHead>Vessel Type</TableHead>
                  <TableHead>Fuel Type</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead className="text-right">GHG Intensity</TableHead>
                  <TableHead className="text-right">Fuel Consumption</TableHead>
                  <TableHead className="text-right">Distance</TableHead>
                  <TableHead className="text-right">Total Emissions</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoutes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No routes found matching the selected filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRoutes.map((route) => (
                    <TableRow key={route.routeId}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {route.routeId}
                          {route.isBaseline && (
                            <Badge variant="outline" className="bg-primary-light text-primary">
                              Baseline
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{route.vesselType}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{route.fuelType}</Badge>
                      </TableCell>
                      <TableCell>{route.year}</TableCell>
                      <TableCell className="text-right font-medium">
                        {route.ghgIntensity.toFixed(2)} <span className="text-xs text-muted-foreground">gCO₂e/MJ</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {route.fuelConsumption.toLocaleString()} <span className="text-xs text-muted-foreground">t</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {route.distance.toLocaleString()} <span className="text-xs text-muted-foreground">km</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {route.totalEmissions.toLocaleString()} <span className="text-xs text-muted-foreground">t</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          variant={route.isBaseline ? "secondary" : "outline"}
                          onClick={() => handleSetBaseline(route.routeId)}
                          disabled={route.isBaseline}
                        >
                          {route.isBaseline ? 'Current Baseline' : 'Set Baseline'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoutesTab;
