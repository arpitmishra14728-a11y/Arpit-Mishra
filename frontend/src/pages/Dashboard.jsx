import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Ship, GitCompare, Landmark, Users } from 'lucide-react';
import RoutesTab from '@/components/dashboard/RoutesTab';
import CompareTab from '@/components/dashboard/CompareTab';
import BankingTab from '@/components/dashboard/BankingTab';
import PoolingTab from '@/components/dashboard/PoolingTab';
import Header from '@/components/dashboard/Header';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('routes');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Fuel EU Compliance Dashboard
          </h1>
          <p className="text-muted-foreground">
            Monitor and manage your fleet's compliance with EU fuel regulations
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid bg-card border border-border">
            <TabsTrigger value="routes" className="flex items-center gap-2">
              <Ship className="h-4 w-4" />
              <span>Routes</span>
            </TabsTrigger>
            <TabsTrigger value="compare" className="flex items-center gap-2">
              <GitCompare className="h-4 w-4" />
              <span>Compare</span>
            </TabsTrigger>
            <TabsTrigger value="banking" className="flex items-center gap-2">
              <Landmark className="h-4 w-4" />
              <span>Banking</span>
            </TabsTrigger>
            <TabsTrigger value="pooling" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Pooling</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="routes" className="space-y-4">
            <RoutesTab />
          </TabsContent>

          <TabsContent value="compare" className="space-y-4">
            <CompareTab />
          </TabsContent>

          <TabsContent value="banking" className="space-y-4">
            <BankingTab />
          </TabsContent>

          <TabsContent value="pooling" className="space-y-4">
            <PoolingTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
