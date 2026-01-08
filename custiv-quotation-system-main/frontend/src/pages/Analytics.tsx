import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  FileText, 
  Clock, 
  CheckCircle, 
  Calendar,
  Users,
  Target,
  Activity,
  BarChart3,
  PieChart as PieChartLucide
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// Sample data - in real app, this would come from your API
const generateSampleData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const quotationTrends = months.map(month => ({
    month,
    quotations: Math.floor(Math.random() * 50) + 20,
    value: Math.floor(Math.random() * 500000) + 200000,
    accepted: Math.floor(Math.random() * 20) + 5
  }));

  const statusDistribution = [
    { name: 'Draft', value: 35, color: '#6B7280' },
    { name: 'Sent', value: 40, color: '#3B82F6' },
    { name: 'Accepted', value: 20, color: '#10B981' },
    { name: 'Rejected', value: 5, color: '#EF4444' }
  ];

  const topClients = [
    { name: 'ElectroMakes', quotations: 15, value: 850000, conversion: 75 },
    { name: 'TechCorp Industries', quotations: 12, value: 720000, conversion: 67 },
    { name: 'Manufacturing Plus', quotations: 10, value: 650000, conversion: 80 },
    { name: 'Industrial Solutions', quotations: 8, value: 480000, conversion: 62 },
    { name: 'Precision Parts Co', quotations: 6, value: 320000, conversion: 83 }
  ];

  const conversionFunnel = [
    { stage: 'Total Quotations', count: 150, percentage: 100 },
    { stage: 'Sent to Clients', count: 120, percentage: 80 },
    { stage: 'Client Responses', count: 90, percentage: 60 },
    { stage: 'Accepted Orders', count: 45, percentage: 30 }
  ];

  return { quotationTrends, statusDistribution, topClients, conversionFunnel };
};

const Analytics = () => {
  const [data, setData] = useState(generateSampleData());
  const [timeRange, setTimeRange] = useState('6M');

  // Key metrics calculations
  const totalQuotations = data.quotationTrends.reduce((sum, item) => sum + item.quotations, 0);
  const totalValue = data.quotationTrends.reduce((sum, item) => sum + item.value, 0);
  const totalAccepted = data.quotationTrends.reduce((sum, item) => sum + item.accepted, 0);
  const conversionRate = ((totalAccepted / totalQuotations) * 100).toFixed(1);
  const avgQuotationValue = Math.round(totalValue / totalQuotations);

  // Growth calculations (comparing last two periods)
  const lastPeriod = data.quotationTrends[data.quotationTrends.length - 1];
  const previousPeriod = data.quotationTrends[data.quotationTrends.length - 2];
  const quotationGrowth = previousPeriod ? ((lastPeriod.quotations - previousPeriod.quotations) / previousPeriod.quotations * 100).toFixed(1) : 0;
  const valueGrowth = previousPeriod ? ((lastPeriod.value - previousPeriod.value) / previousPeriod.value * 100).toFixed(1) : 0;

  const formatCurrency = (amount) => {
    return `₹${(amount / 100000).toFixed(1)}L`;
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Business insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          {['1M', '3M', '6M', '1Y'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">Total Quotations</p>
                <p className="text-2xl font-bold text-blue-900">{totalQuotations}</p>
                <div className="flex items-center mt-1">
                  {quotationGrowth > 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                  )}
                  <span className={`text-sm ${quotationGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(quotationGrowth)}% vs last month
                  </span>
                </div>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">Total Value</p>
                <p className="text-2xl font-bold text-green-900">{formatCurrency(totalValue)}</p>
                <div className="flex items-center mt-1">
                  {valueGrowth > 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                  )}
                  <span className={`text-sm ${valueGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(valueGrowth)}% vs last month
                  </span>
                </div>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">Conversion Rate</p>
                <p className="text-2xl font-bold text-purple-900">{conversionRate}%</p>
                <p className="text-sm text-purple-600 mt-1">
                  {totalAccepted} of {totalQuotations} accepted
                </p>
              </div>
              <Target className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700">Avg Quote Value</p>
                <p className="text-2xl font-bold text-orange-900">{formatCurrency(avgQuotationValue)}</p>
                <p className="text-sm text-orange-600 mt-1">
                  Per quotation
                </p>
              </div>
              <Activity className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-700">Active Clients</p>
                <p className="text-2xl font-bold text-indigo-900">{data.topClients.length}</p>
                <p className="text-sm text-indigo-600 mt-1">
                  This period
                </p>
              </div>
              <Users className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quotation Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Quotation Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.quotationTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'quotations' ? value : formatCurrency(value),
                    name === 'quotations' ? 'Quotations' : 'Value'
                  ]}
                />
                <Area 
                  type="monotone" 
                  dataKey="quotations" 
                  stroke="#3B82F6" 
                  fill="#93C5FD" 
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChartLucide className="w-5 h-5 mr-2" />
              Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {data.statusDistribution.map((entry) => (
                <div key={entry.name} className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm">{entry.name}: {entry.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Value Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Revenue Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.quotationTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={formatCurrency} />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Value']} />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Conversion Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Conversion Funnel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.conversionFunnel.map((stage, index) => (
                <div key={stage.stage} className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{stage.stage}</span>
                    <span className="text-sm text-gray-600">
                      {stage.count} ({stage.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${
                        index === 0 ? 'bg-blue-500' :
                        index === 1 ? 'bg-green-500' :
                        index === 2 ? 'bg-yellow-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${stage.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Clients Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Top Clients by Value
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Client Name</th>
                  <th className="text-left py-3 px-4">Quotations</th>
                  <th className="text-left py-3 px-4">Total Value</th>
                  <th className="text-left py-3 px-4">Conversion Rate</th>
                  <th className="text-left py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.topClients.map((client, index) => (
                  <tr key={client.name} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{client.name}</td>
                    <td className="py-3 px-4">{client.quotations}</td>
                    <td className="py-3 px-4 font-semibold">{formatCurrency(client.value)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-12 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${client.conversion}%` }}
                          />
                        </div>
                        <span>{client.conversion}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={client.conversion > 70 ? 'success' : 'secondary'}>
                        {client.conversion > 70 ? 'High Value' : 'Standard'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Insights Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">📊 Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-semibold text-green-700 mb-2">✅ Performing Well</h4>
              <ul className="text-sm space-y-1">
                <li>• High conversion rate: {conversionRate}%</li>
                <li>• Growing quotation volume</li>
                <li>• Strong client retention</li>
              </ul>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-semibold text-yellow-700 mb-2">⚠️ Areas to Watch</h4>
              <ul className="text-sm space-y-1">
                <li>• Response time optimization</li>
                <li>• Quote-to-order conversion</li>
                <li>• Seasonal trends impact</li>
              </ul>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-semibold text-blue-700 mb-2">🎯 Opportunities</h4>
              <ul className="text-sm space-y-1">
                <li>• Expand high-value clients</li>
                <li>• Automate follow-ups</li>
                <li>• Cross-sell opportunities</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;