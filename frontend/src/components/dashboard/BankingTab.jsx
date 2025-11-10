import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Landmark, TrendingUp, ArrowDownToLine, CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const BankingTab = () => {
  const [selectedYear, setSelectedYear] = useState('2024');
  const [bankAmount, setBankAmount] = useState('');
  const [applyAmount, setApplyAmount] = useState('');
  
  // Mock compliance balance data
  const [complianceData, setComplianceData] = useState({
    2024: { cb_before: 125.5, banked: 50, cb_after: 75.5 },
    2023: { cb_before: 200, banked: 100, cb_after: 100 },
    2022: { cb_before: -50, banked: 0, cb_after: -50 }
  });
  
  const currentYearData = complianceData[selectedYear];
  const canBank = currentYearData.cb_after > 0;
  const canApply = currentYearData.banked > 0;

  const handleBank = () => {
    const amount = parseFloat(bankAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Invalid amount', {
        description: 'Please enter a valid positive amount to bank.'
      });
      return;
    }
    
    if (amount > currentYearData.cb_after) {
      toast.error('Insufficient balance', {
        description: `Cannot bank ${amount}. Available balance: ${currentYearData.cb_after.toFixed(2)}`
      });
      return;
    }
    
    setComplianceData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        banked: prev[selectedYear].banked + amount,
        cb_after: prev[selectedYear].cb_after - amount
      }
    }));
    
    toast.success('Balance banked successfully', {
      description: `${amount.toFixed(2)} units have been added to your banked surplus.`
    });
    setBankAmount('');
  };

  const handleApply = () => {
    const amount = parseFloat(applyAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Invalid amount', {
        description: 'Please enter a valid positive amount to apply.'
      });
      return;
    }
    
    if (amount > currentYearData.banked) {
      toast.error('Insufficient banked balance', {
        description: `Cannot apply ${amount}. Banked balance: ${currentYearData.banked.toFixed(2)}`
      });
      return;
    }
    
    setComplianceData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        banked: prev[selectedYear].banked - amount,
        cb_after: prev[selectedYear].cb_after + amount
      }
    }));
    
    toast.success('Banked balance applied successfully', {
      description: `${amount.toFixed(2)} units have been applied to your current balance.`
    });
    setApplyAmount('');
  };

  return (
    <div className="space-y-6">
      {/* Info Alert */}
      <Alert className="border-primary/50 bg-primary-light">
        <Info className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">Fuel EU Article 20 – Banking</AlertTitle>
        <AlertDescription className="text-primary/80">
          Bank positive compliance balance for future use or apply previously banked surplus to offset current deficits.
        </AlertDescription>
      </Alert>

      {/* Year Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Year</CardTitle>
          <CardDescription>Choose the compliance year to view and manage</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CB Before Actions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${currentYearData.cb_before >= 0 ? 'text-success' : 'text-destructive'}`}>
              {currentYearData.cb_before.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Initial compliance balance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Banked Surplus</CardTitle>
            <Landmark className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {currentYearData.banked.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Available for application</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CB After Actions</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${currentYearData.cb_after >= 0 ? 'text-success' : 'text-destructive'}`}>
              {currentYearData.cb_after.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Current compliance balance</p>
          </CardContent>
        </Card>
      </div>

      {/* Banking Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Bank Positive CB */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowDownToLine className="h-5 w-5" />
              Bank Positive Balance
            </CardTitle>
            <CardDescription>
              Save current positive balance for future use
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!canBank && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Banking not available</AlertTitle>
                <AlertDescription>
                  You need a positive compliance balance to bank surplus.
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="bank-amount">Amount to Bank</Label>
              <Input
                id="bank-amount"
                type="number"
                placeholder="Enter amount"
                value={bankAmount}
                onChange={(e) => setBankAmount(e.target.value)}
                disabled={!canBank}
                step="0.01"
                min="0"
              />
              <p className="text-xs text-muted-foreground">
                Available to bank: {currentYearData.cb_after.toFixed(2)} units
              </p>
            </div>
            
            <Button 
              onClick={handleBank} 
              disabled={!canBank || !bankAmount}
              className="w-full"
            >
              Bank Balance
            </Button>
          </CardContent>
        </Card>

        {/* Apply Banked Surplus */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Apply Banked Surplus
            </CardTitle>
            <CardDescription>
              Use previously banked balance to offset deficit
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!canApply && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No banked balance</AlertTitle>
                <AlertDescription>
                  You need banked surplus to apply to current balance.
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="apply-amount">Amount to Apply</Label>
              <Input
                id="apply-amount"
                type="number"
                placeholder="Enter amount"
                value={applyAmount}
                onChange={(e) => setApplyAmount(e.target.value)}
                disabled={!canApply}
                step="0.01"
                min="0"
              />
              <p className="text-xs text-muted-foreground">
                Available to apply: {currentYearData.banked.toFixed(2)} units
              </p>
            </div>
            
            <Button 
              onClick={handleApply} 
              disabled={!canApply || !applyAmount}
              className="w-full"
              variant="secondary"
            >
              Apply Balance
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Balance Summary for {selectedYear}</CardTitle>
          <CardDescription>Overview of banking activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">Initial Balance</p>
                  <p className="text-sm text-muted-foreground">Starting compliance balance</p>
                </div>
              </div>
              <Badge variant={currentYearData.cb_before >= 0 ? "default" : "destructive"} className="text-base px-3 py-1">
                {currentYearData.cb_before >= 0 ? '+' : ''}{currentYearData.cb_before.toFixed(2)}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary-light flex items-center justify-center">
                  <Landmark className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Banked Surplus</p>
                  <p className="text-sm text-muted-foreground">Reserved for future use</p>
                </div>
              </div>
              <Badge variant="outline" className="text-base px-3 py-1 bg-primary-light text-primary">
                {currentYearData.banked.toFixed(2)}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-success-light flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="font-medium">Current Balance</p>
                  <p className="text-sm text-muted-foreground">After all transactions</p>
                </div>
              </div>
              <Badge variant={currentYearData.cb_after >= 0 ? "default" : "destructive"} className="text-base px-3 py-1">
                {currentYearData.cb_after >= 0 ? '+' : ''}{currentYearData.cb_after.toFixed(2)}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BankingTab;
