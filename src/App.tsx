import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Thermometer, 
  Plus, 
  Edit3, 
  Save, 
  Check, 
  AlertTriangle, 
  Camera, 
  Trash2, 
  FileText,
  X,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Wrench,
  Snowflake,
  Refrigerator,
  Apple,
  Milk
} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  type: 'congelado' | 'refrigerado';
  temperature?: number;
  productTemperature?: number;
  saved: boolean;
  status: 'operativo' | 'problema' | 'mantencion';
  workOrder?: string;
}

interface Product {
  ean: string;
  name: string;
  price: number;
  quantity: number;
}

interface TemperatureRecord {
  equipmentId: string;
  temperature: number;
  timestamp: Date;
  timeBlock: string;
}

const stores = [
  'Jumbo La Reina',
  'Jumbo Costanera', 
  'Jumbo Alto Las Condes',
  'Jumbo Viña del Mar'
];

const categories = [
  'Congelados',
  'Refrigerados', 
  'Frutas y Verduras',
  'Lácteos y Quesos'
];

const timeBlocks = [
  '09:00 am',
  '13:00 pm', 
  '17:00 pm',
  '21:00 pm'
];

const mockProducts: { [key: string]: { name: string; price: number } } = {
  '7802820000123': { name: 'Helado Vainilla 1L', price: 2990 },
  '7802820000456': { name: 'Pizza Congelada', price: 3490 },
  '7802820000789': { name: 'Verduras Congeladas', price: 1890 },
  '7802820001234': { name: 'Yogurt Natural', price: 890 },
  '7802820005678': { name: 'Queso Gouda', price: 4590 },
  '7802820009012': { name: 'Leche Entera 1L', price: 1290 }
};

const sampleEANCodes = Object.keys(mockProducts);

function App() {
  const [currentStep, setCurrentStep] = useState<'store' | 'category' | 'equipment'>('store');
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTimeBlock, setSelectedTimeBlock] = useState('');
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: '', type: 'congelado' as 'congelado' | 'refrigerado', id: '' });
  const [affectedProducts, setAffectedProducts] = useState<{ [equipmentId: string]: Product[] }>({});
  const [scanningFor, setScanningFor] = useState<string | null>(null);
  const [eanInput, setEanInput] = useState('');
  const [temperatureRecords, setTemperatureRecords] = useState<TemperatureRecord[]>([]);
  const [showPDFReport, setShowPDFReport] = useState(false);

  // Initialize equipment based on category
  useEffect(() => {
    if (selectedCategory) {
      const getInitialEquipment = (): Equipment[] => {
        const baseEquipment = {
          'Congelados': [
            { id: 'CONG-001', name: 'Congelador 1', type: 'congelado' as const },
            { id: 'CONG-002', name: 'Congelador 2', type: 'congelado' as const },
            { id: 'CONG-003', name: 'Isla Congelados', type: 'congelado' as const }
          ],
          'Refrigerados': [
            { id: 'REF-001', name: 'Vitrina Refrigerada 1', type: 'refrigerado' as const },
            { id: 'REF-002', name: 'Vitrina Refrigerada 2', type: 'refrigerado' as const }
          ],
          'Frutas y Verduras': [
            { id: 'FV-001', name: 'Vitrina Frutas', type: 'refrigerado' as const },
            { id: 'FV-002', name: 'Vitrina Verduras', type: 'refrigerado' as const }
          ],
          'Lácteos y Quesos': [
            { id: 'LQ-001', name: 'Vitrina Lácteos', type: 'refrigerado' as const },
            { id: 'LQ-002', name: 'Vitrina Quesos 1', type: 'refrigerado' as const },
            { id: 'LQ-003', name: 'Vitrina Quesos 2', type: 'refrigerado' as const }
          ]
        };

        const statusOptions: Equipment['status'][] = ['operativo', 'problema', 'mantencion'];
        
        return (baseEquipment[selectedCategory as keyof typeof baseEquipment] || []).map(eq => ({
          ...eq,
          saved: false,
          status: statusOptions[Math.floor(Math.random() * statusOptions.length)],
          workOrder: Math.random() > 0.7 ? `OT-2024-${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')}` : undefined
        }));
      };

      setEquipment(getInitialEquipment());
    }
  }, [selectedCategory]);

  const handleStoreSelect = (store: string) => {
    setSelectedStore(store);
    setCurrentStep('category');
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setCurrentStep('equipment');
  };

  const handleTimeBlockSelect = (timeBlock: string) => {
    setSelectedTimeBlock(timeBlock);
  };

  const addEquipment = () => {
    const newId = `NEW-${Date.now()}`;
    const newEquipment: Equipment = {
      id: newId,
      name: `Nuevo Equipo ${equipment.length + 1}`,
      type: 'refrigerado',
      saved: false,
      status: 'operativo'
    };
    setEquipment([...equipment, newEquipment]);
    setEditingId(newId);
    setEditForm({ name: newEquipment.name, type: newEquipment.type, id: newEquipment.id });
  };

  const startEdit = (eq: Equipment) => {
    setEditingId(eq.id);
    setEditForm({ name: eq.name, type: eq.type, id: eq.id });
  };

  const saveEdit = () => {
    setEquipment(equipment.map(eq => 
      eq.id === editingId 
        ? { ...eq, name: editForm.name, type: editForm.type, id: editForm.id }
        : eq
    ));
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const updateTemperature = (id: string, temperature: number) => {
    setEquipment(equipment.map(eq => 
      eq.id === id ? { ...eq, temperature, saved: false } : eq
    ));
  };

  const updateProductTemperature = (id: string, productTemperature: number) => {
    setEquipment(equipment.map(eq => 
      eq.id === id ? { ...eq, productTemperature, saved: false } : eq
    ));
  };

  const updateEquipmentStatus = (id: string, status: Equipment['status']) => {
    setEquipment(equipment.map(eq => {
      if (eq.id === id) {
        const workOrder = status === 'mantencion' 
          ? `OT-2024-${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')}`
          : undefined;
        return { ...eq, status, workOrder };
      }
      return eq;
    }));
  };

  const saveTemperature = (id: string) => {
    const eq = equipment.find(e => e.id === id);
    if (eq && eq.temperature !== undefined && selectedTimeBlock) {
      const record: TemperatureRecord = {
        equipmentId: id,
        temperature: eq.temperature,
        timestamp: new Date(),
        timeBlock: selectedTimeBlock
      };
      setTemperatureRecords([...temperatureRecords, record]);
      
      setEquipment(equipment.map(e => 
        e.id === id ? { ...e, saved: true } : e
      ));
    }
  };

  const isTemperatureOutOfRange = (equipment: Equipment): boolean => {
    if (equipment.temperature === undefined) return false;
    
    if (equipment.type === 'congelado') {
      return equipment.temperature < -12 || equipment.temperature > -5;
    } else {
      return equipment.temperature < 0 || equipment.temperature > 8;
    }
  };

  const handleScanEAN = (equipmentId: string) => {
    setScanningFor(equipmentId);
    setEanInput('');
  };

  const processEANScan = () => {
    if (eanInput && scanningFor && mockProducts[eanInput]) {
      const product: Product = {
        ean: eanInput,
        name: mockProducts[eanInput].name,
        price: mockProducts[eanInput].price,
        quantity: 1
      };

      setAffectedProducts(prev => ({
        ...prev,
        [scanningFor]: [...(prev[scanningFor] || []), product]
      }));

      setScanningFor(null);
      setEanInput('');
    }
  };

  const updateProductQuantity = (equipmentId: string, ean: string, quantity: number) => {
    setAffectedProducts(prev => ({
      ...prev,
      [equipmentId]: prev[equipmentId]?.map(p => 
        p.ean === ean ? { ...p, quantity } : p
      ) || []
    }));
  };

  const removeProduct = (equipmentId: string, ean: string) => {
    setAffectedProducts(prev => ({
      ...prev,
      [equipmentId]: prev[equipmentId]?.filter(p => p.ean !== ean) || []
    }));
  };

  const getTotalLoss = (): number => {
    return Object.values(affectedProducts).flat().reduce((total, product) => 
      total + (product.price * product.quantity), 0
    );
  };

  const getEquipmentStats = () => {
    const congelados = equipment.filter(eq => eq.type === 'congelado');
    const refrigerados = equipment.filter(eq => eq.type === 'refrigerado');
    
    return {
      congelados: {
        total: congelados.length,
        operativo: congelados.filter(eq => eq.status === 'operativo').length,
        problema: congelados.filter(eq => eq.status === 'problema').length,
        mantencion: congelados.filter(eq => eq.status === 'mantencion').length
      },
      refrigerados: {
        total: refrigerados.length,
        operativo: refrigerados.filter(eq => eq.status === 'operativo').length,
        problema: refrigerados.filter(eq => eq.status === 'problema').length,
        mantencion: refrigerados.filter(eq => eq.status === 'mantencion').length
      }
    };
  };

  const getStatusColor = (status: Equipment['status']) => {
    switch (status) {
      case 'operativo': return 'text-green-600 bg-green-50';
      case 'problema': return 'text-red-600 bg-red-50';
      case 'mantencion': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: Equipment['status']) => {
    switch (status) {
      case 'operativo': return <CheckCircle className="w-4 h-4" />;
      case 'problema': return <AlertCircle className="w-4 h-4" />;
      case 'mantencion': return <Wrench className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const PDFReport = () => {
    const stats = getEquipmentStats();
    const totalLoss = getTotalLoss();
    const equipmentWithProblems = equipment.filter(eq => eq.status === 'problema' || isTemperatureOutOfRange(eq));
    const equipmentInMaintenance = equipment.filter(eq => eq.status === 'mantencion');
    const totalProducts = Object.values(affectedProducts).flat().length;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* PDF Header */}
          <div className="bg-blue-600 text-white p-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold">INFORME DIARIO DE TEMPERATURAS</h1>
                <p className="text-blue-100 mt-1">{selectedStore} - {selectedCategory}</p>
                <p className="text-blue-100 text-sm">Fecha: {new Date().toLocaleDateString('es-CL')}</p>
              </div>
              <button 
                onClick={() => setShowPDFReport(false)}
                className="text-white hover:bg-blue-700 p-2 rounded"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Resumen Ejecutivo */}
            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-blue-200 pb-2">
                📊 RESUMEN EJECUTIVO
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                  <h3 className="font-semibold text-red-800">Pérdidas Totales</h3>
                  <p className="text-2xl font-bold text-red-600">${totalLoss.toLocaleString('es-CL')}</p>
                  <p className="text-sm text-red-600">{totalProducts} productos afectados</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
                  <h3 className="font-semibold text-yellow-800">Equipos con Problemas</h3>
                  <p className="text-2xl font-bold text-yellow-600">{equipmentWithProblems.length}</p>
                  <p className="text-sm text-yellow-600">Requieren atención inmediata</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <h3 className="font-semibold text-blue-800">En Mantención</h3>
                  <p className="text-2xl font-bold text-blue-600">{equipmentInMaintenance.length}</p>
                  <p className="text-sm text-blue-600">Con órdenes de trabajo</p>
                </div>
              </div>
            </section>

            {/* Estado General de Equipos */}
            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-blue-200 pb-2">
                🔧 ESTADO GENERAL DE EQUIPOS
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-3">Equipos Congelados</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total:</span>
                      <span className="font-semibold">{stats.congelados.total}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Operativos:</span>
                      <span className="font-semibold">{stats.congelados.operativo}</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>Con Problemas:</span>
                      <span className="font-semibold">{stats.congelados.problema}</span>
                    </div>
                    <div className="flex justify-between text-yellow-600">
                      <span>En Mantención:</span>
                      <span className="font-semibold">{stats.congelados.mantencion}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-3">Equipos Refrigerados</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total:</span>
                      <span className="font-semibold">{stats.refrigerados.total}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Operativos:</span>
                      <span className="font-semibold">{stats.refrigerados.operativo}</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>Con Problemas:</span>
                      <span className="font-semibold">{stats.refrigerados.problema}</span>
                    </div>
                    <div className="flex justify-between text-yellow-600">
                      <span>En Mantención:</span>
                      <span className="font-semibold">{stats.refrigerados.mantencion}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Equipos con Discrepancias */}
            {equipmentWithProblems.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-red-200 pb-2">
                  ⚠️ EQUIPOS CON DISCREPANCIAS - REPORTE PARA MANTENCIÓN
                </h2>
                <div className="space-y-3">
                  {equipmentWithProblems.map(eq => (
                    <div key={eq.id} className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-red-800">{eq.name} ({eq.id})</h3>
                          <p className="text-sm text-red-600">
                            Tipo: {eq.type === 'congelado' ? 'Congelado' : 'Refrigerado'}
                          </p>
                          {eq.temperature !== undefined && (
                            <p className="text-sm text-red-600">
                              Temperatura registrada: {eq.temperature}°C
                              {isTemperatureOutOfRange(eq) && (
                                <span className="ml-2 font-semibold">⚠️ FUERA DE RANGO</span>
                              )}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(eq.status)}`}>
                            {eq.status.toUpperCase()}
                          </span>
                          {eq.workOrder && (
                            <p className="text-xs text-gray-600 mt-1">OT: {eq.workOrder}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Órdenes de Trabajo */}
            {equipmentInMaintenance.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-yellow-200 pb-2">
                  🔨 ÓRDENES DE TRABAJO ACTIVAS
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {equipmentInMaintenance.map(eq => (
                    <div key={eq.id} className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold text-yellow-800">{eq.name}</h3>
                          <p className="text-sm text-yellow-600">ID: {eq.id}</p>
                          <p className="text-sm text-yellow-600">
                            Tipo: {eq.type === 'congelado' ? 'Congelado' : 'Refrigerado'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-yellow-800">{eq.workOrder}</p>
                          <p className="text-xs text-yellow-600">Orden de Trabajo</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Análisis de Temperaturas */}
            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-blue-200 pb-2">
                🌡️ ANÁLISIS DE TEMPERATURAS
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-800">Registros Totales</h3>
                  <p className="text-2xl font-bold text-blue-600">{temperatureRecords.length}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-800">Equipos Monitoreados</h3>
                  <p className="text-2xl font-bold text-green-600">{equipment.length}</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-purple-800">Bloques Horarios</h3>
                  <p className="text-2xl font-bold text-purple-600">{timeBlocks.length}</p>
                </div>
              </div>
            </section>

            {/* Footer del Reporte */}
            <section className="border-t pt-4 mt-8">
              <div className="text-center text-sm text-gray-600">
                <p>Reporte generado automáticamente el {new Date().toLocaleString('es-CL')}</p>
                <p>Sistema de Control de Temperaturas - {selectedStore}</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  };

  if (currentStep === 'store') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-2xl mx-auto pt-12">
          <div className="text-center mb-8">
            <Building2 className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Control de Temperaturas</h1>
            <p className="text-gray-600">Sistema de monitoreo para equipos de frío</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Seleccionar Local</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stores.map((store) => (
                <button
                  key={store}
                  onClick={() => handleStoreSelect(store)}
                  className="p-6 bg-gray-50 hover:bg-blue-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-all duration-200 text-center"
                >
                  <div className="flex flex-col items-center">
                    <Building2 className="w-12 h-12 text-blue-600 mb-3" />
                    <span className="font-medium text-gray-800">{store}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'category') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-2xl mx-auto pt-12">
          <div className="text-center mb-8">
            <Thermometer className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{selectedStore}</h1>
            <p className="text-gray-600">Seleccionar categoría de equipos</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Selecciona la Categoría</h2>
              <button
                onClick={() => setCurrentStep('store')}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Cambiar local
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((category, index) => {
                const icons = [
                  <Snowflake className="w-12 h-12 text-blue-500 mb-3" />,
                  <Refrigerator className="w-12 h-12 text-blue-600 mb-3" />,
                  <Apple className="w-12 h-12 text-green-500 mb-3" />,
                  <Milk className="w-12 h-12 text-yellow-500 mb-3" />
                ];
                
                return (
                <button
                  key={category}
                  onClick={() => handleCategorySelect(category)}
                  className="p-6 bg-gray-50 hover:bg-blue-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-all duration-200 text-center"
                >
                  <div className="flex flex-col items-center">
                    {icons[index]}
                    <span className="font-medium text-gray-800">{category}</span>
                  </div>
                </button>
              );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{selectedStore}</h1>
              <p className="text-gray-600">{selectedCategory}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 mt-4 lg:mt-0">
              <button
                onClick={() => setCurrentStep('category')}
                className="px-4 py-2 text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Cambiar categoría
              </button>
              <button
                onClick={() => setShowPDFReport(true)}
                className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FileText className="w-4 h-4 mr-2" />
                Generar Informe PDF
              </button>
            </div>
          </div>
        </div>

        {/* Time Block Selection */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Seleccionar Bloque Horario</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {timeBlocks.map((block) => (
              <button
                key={block}
                onClick={() => handleTimeBlockSelect(block)}
                className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                  selectedTimeBlock === block
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                <Clock className="w-4 h-4 mx-auto mb-1" />
                <span className="text-sm font-medium">{block}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Statistics Panel */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Panel de Control</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(() => {
              const stats = getEquipmentStats();
              const totalLoss = getTotalLoss();
              const totalProducts = Object.values(affectedProducts).flat().length;
              
              return (
                <>
                  <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                    <h3 className="font-semibold text-green-800">Equipos Operativos</h3>
                    <p className="text-2xl font-bold text-green-600">
                      {stats.congelados.operativo + stats.refrigerados.operativo}
                    </p>
                    <p className="text-sm text-green-600">
                      C: {stats.congelados.operativo} | R: {stats.refrigerados.operativo}
                    </p>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                    <h3 className="font-semibold text-red-800">Con Problemas</h3>
                    <p className="text-2xl font-bold text-red-600">
                      {stats.congelados.problema + stats.refrigerados.problema}
                    </p>
                    <p className="text-sm text-red-600">
                      C: {stats.congelados.problema} | R: {stats.refrigerados.problema}
                    </p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
                    <h3 className="font-semibold text-yellow-800">En Mantención</h3>
                    <p className="text-2xl font-bold text-yellow-600">
                      {stats.congelados.mantencion + stats.refrigerados.mantencion}
                    </p>
                    <p className="text-sm text-yellow-600">
                      C: {stats.congelados.mantencion} | R: {stats.refrigerados.mantencion}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                    <h3 className="font-semibold text-purple-800">Pérdidas Totales</h3>
                    <p className="text-2xl font-bold text-purple-600">
                      ${totalLoss.toLocaleString('es-CL')}
                    </p>
                    <p className="text-sm text-purple-600">
                      {totalProducts} productos afectados
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* Equipment List */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Equipos de Frío</h2>
            <button
              onClick={addEquipment}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Equipo
            </button>
          </div>

          <div className="space-y-4">
            {equipment.map((eq) => (
              <div key={eq.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Equipment Info */}
                  <div className="flex-1">
                    {editingId === eq.id ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Nombre del equipo"
                        />
                        <select
                          value={editForm.type}
                          onChange={(e) => setEditForm({ ...editForm, type: e.target.value as 'congelado' | 'refrigerado' })}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="congelado">Congelado</option>
                          <option value="refrigerado">Refrigerado</option>
                        </select>
                        <input
                          type="text"
                          value={editForm.id}
                          onChange={(e) => setEditForm({ ...editForm, id: e.target.value })}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="ID del equipo"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-800">{eq.name}</h3>
                          <span className="text-sm text-gray-500">({eq.id})</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            eq.type === 'congelado' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {eq.type === 'congelado' ? 'Congelado' : 'Refrigerado'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={eq.status}
                            onChange={(e) => updateEquipmentStatus(eq.id, e.target.value as Equipment['status'])}
                            className={`px-2 py-1 rounded-full text-xs font-semibold border-0 ${getStatusColor(eq.status)}`}
                          >
                            <option value="operativo">Operativo</option>
                            <option value="problema">Problema</option>
                            <option value="mantencion">Mantención</option>
                          </select>
                          {eq.workOrder && (
                            <span className="text-xs text-gray-500">OT: {eq.workOrder}</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Temperature Input */}
                  {!selectedTimeBlock && (
                    <div className="text-sm text-yellow-600 bg-yellow-50 px-3 py-2 rounded-lg">
                      Selecciona un bloque horario para registrar temperaturas
                    </div>
                  )}

                  {selectedTimeBlock && (
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      <div className="flex items-center gap-2">
                        <Thermometer className="w-4 h-4 text-blue-600" />
                        <input
                          type="number"
                          step="0.1"
                          value={eq.temperature || ''}
                          onChange={(e) => updateTemperature(eq.id, parseFloat(e.target.value))}
                          className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="°C"
                        />
                      </div>

                      {/* Temperature validation */}
                      {eq.temperature !== undefined && isTemperatureOutOfRange(eq) && (
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-red-600">Fuera de rango</span>
                          <input
                            type="number"
                            step="0.1"
                            value={eq.productTemperature || ''}
                            onChange={(e) => updateProductTemperature(eq.id, parseFloat(e.target.value))}
                            className="w-20 px-2 py-1 border border-red-300 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            placeholder="Temp. producto"
                          />
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        {editingId === eq.id ? (
                          <>
                            <button
                              onClick={saveEdit}
                              className="p-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(eq)}
                              className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {eq.temperature !== undefined && !eq.saved && (
                              <button
                                onClick={() => saveTemperature(eq.id)}
                                className="p-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                            )}
                            {eq.saved && (
                              <div className="flex items-center px-3 py-2 bg-green-100 text-green-800 rounded-lg">
                                <Check className="w-4 h-4 mr-1" />
                                <span className="text-sm">Guardado</span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Affected Products Section */}
                {eq.temperature !== undefined && isTemperatureOutOfRange(eq) && eq.productTemperature !== undefined && (
                  <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-red-800">Productos Afectados</h4>
                      <button
                        onClick={() => handleScanEAN(eq.id)}
                        className="flex items-center px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
                      >
                        <Camera className="w-4 h-4 mr-1" />
                        Escanear EAN
                      </button>
                    </div>

                    {/* EAN Scanner Modal */}
                    {scanningFor === eq.id && (
                      <div className="mb-4 p-3 bg-white rounded border">
                        <h5 className="font-medium mb-2">Escanear Código EAN</h5>
                        <div className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={eanInput}
                            onChange={(e) => setEanInput(e.target.value)}
                            placeholder="Ingresa código EAN"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={processEANScan}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          >
                            Buscar
                          </button>
                          <button
                            onClick={() => setScanningFor(null)}
                            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p className="mb-1">Códigos de ejemplo:</p>
                          <div className="flex flex-wrap gap-2">
                            {sampleEANCodes.map(code => (
                              <button
                                key={code}
                                onClick={() => setEanInput(code)}
                                className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200"
                              >
                                {code}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Products List */}
                    {affectedProducts[eq.id] && affectedProducts[eq.id].length > 0 && (
                      <div className="space-y-2">
                        {affectedProducts[eq.id].map((product) => (
                          <div key={product.ean} className="flex items-center justify-between bg-white p-3 rounded border">
                            <div className="flex-1">
                              <p className="font-medium text-gray-800">{product.name}</p>
                              <p className="text-sm text-gray-600">EAN: {product.ean}</p>
                              <p className="text-sm text-gray-600">Precio unitario: ${product.price.toLocaleString('es-CL')}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                <label className="text-sm text-gray-600">Cantidad:</label>
                                <input
                                  type="number"
                                  min="1"
                                  value={product.quantity}
                                  onChange={(e) => updateProductQuantity(eq.id, product.ean, parseInt(e.target.value) || 1)}
                                  className="w-16 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-red-600">
                                  ${(product.price * product.quantity).toLocaleString('es-CL')}
                                </p>
                              </div>
                              <button
                                onClick={() => removeProduct(eq.id, product.ean)}
                                className="p-1 text-red-600 hover:bg-red-100 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <div className="text-right pt-2 border-t">
                          <p className="font-bold text-red-600">
                            Total equipo: ${affectedProducts[eq.id].reduce((sum, p) => sum + (p.price * p.quantity), 0).toLocaleString('es-CL')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* PDF Report Modal */}
        {showPDFReport && <PDFReport />}
      </div>
    </div>
  );
}

export default App;